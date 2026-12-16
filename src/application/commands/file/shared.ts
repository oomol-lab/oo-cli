import type { Logger } from "pino";
import type { CliExecutionContext } from "../../contracts/cli.ts";
import type {
    FileUploadRecord,
    FileUploadStatus,
} from "../../contracts/file-upload-store.ts";
import type { AuthAccount } from "../../schemas/auth.ts";
import type { UploadSourceFile } from "../shared/upload-source-file.ts";
import type { TeamIdentity } from "../team/identity.ts";

import { z } from "zod";
import { CliUserError } from "../../contracts/cli.ts";
import { mapWithConcurrency } from "../../shared/concurrency.ts";
import { createRetryingFetcher } from "../../shared/retrying-fetcher.ts";
import { parsePositiveIntegerOption } from "../shared/input-parsing.ts";
import { requestOo, requestOoResponse } from "../shared/oo-request.ts";
import { teamIdentityHeaders } from "../team/identity.ts";

export const fileUploadExpiresInMs = ((7 * 24 * 60 * 60) - 1) * 1000;
export const maxFileUploadSizeBytes = 500 * 1024 * 1024;

export type FileUploadRegion = "global" | "cn";

export interface UploadLocalFileOptions {
    region?: FileUploadRegion;
}

export interface FileUploadRecordView {
    downloadUrl: string;
    expiresAt: string;
    fileName: string;
    fileSize: number;
    id: string;
    status: FileUploadStatus;
    uploadedAt: string;
}

interface SliceableBlob {
    size: number;
    slice: (start?: number, end?: number) => Blob;
}

interface MultipartUploadSession {
    key: string;
    partSize: number;
    totalParts: number;
    uploadID: string;
}

interface PresignedPartUrl {
    partNumber: number;
    uploadURL: string;
}

interface UploadedPart {
    etag: string;
    partNumber: number;
}

interface CompleteFileUploadResponse {
    downloadUrl: string;
}

const multipartUploadResponseSchema = z.object({
    success: z.literal(true),
    data: z.object({
        key: z.string().min(1),
        partSize: z.number().int().positive(),
        totalParts: z.number().int().positive(),
        uploadID: z.string().min(1),
    }).passthrough(),
}).passthrough();

const presignedPartUrlsResponseSchema = z.object({
    success: z.literal(true),
    data: z.array(z.object({
        partNumber: z.number().int().positive(),
        uploadURL: z.string().min(1),
    }).passthrough()),
}).passthrough();

const completeFileUploadResponseSchema = z.object({
    success: z.literal(true),
    data: z.object({
        downloadURL: z.string().min(1),
    }).passthrough(),
}).passthrough();

const fileUploadPartExtraRetries = 1;
const fileUploadPartConcurrency = 2;

export function parseFileLimit(value: string | undefined): number | undefined {
    return parsePositiveIntegerOption(
        value,
        "errors.shared.invalidPositiveIntegerOption",
        { min: 1, optionName: "--limit" },
    );
}

export function parseFileStatus(
    value: string | undefined,
): FileUploadStatus | undefined {
    if (value === undefined) {
        return undefined;
    }

    if (value === "active" || value === "expired") {
        return value;
    }

    throw new CliUserError("errors.fileList.invalidStatus", 2, {
        value,
    });
}

export function parseFileUploadRegion(
    value: string | undefined,
): FileUploadRegion | undefined {
    if (value === undefined) {
        return undefined;
    }

    const normalized = value.trim().toLowerCase();
    if (normalized === "global" || normalized === "cn") {
        return normalized;
    }

    throw new CliUserError("errors.fileUpload.invalidRegion", 2, {
        value,
    });
}

export function serializeFileUploadRecord(
    record: FileUploadRecord,
    now: number,
    logger?: Logger,
): FileUploadRecordView {
    return {
        downloadUrl: normalizeFileUploadDownloadUrlForDisplay(
            record.downloadUrl,
            logger,
        ),
        expiresAt: new Date(record.expiresAtMs).toISOString(),
        fileName: record.fileName,
        fileSize: record.fileSize,
        id: record.id,
        status: readFileUploadStatus(record.expiresAtMs, now),
        uploadedAt: new Date(record.uploadedAtMs).toISOString(),
    };
}

export function normalizeFileUploadDownloadUrl(rawUrl: string): string {
    try {
        return normalizeFileUploadDownloadUrlValue(rawUrl);
    }
    catch {
        throw new CliUserError("errors.fileUpload.invalidResponse", 1);
    }
}

export function normalizeFileUploadDownloadUrlForDisplay(
    rawUrl: string,
    logger?: Logger,
): string {
    try {
        return normalizeFileUploadDownloadUrlValue(rawUrl);
    }
    catch (error) {
        logger?.debug(
            {
                errorName: error instanceof Error ? error.name : typeof error,
                rawUrlLength: rawUrl.length,
            },
            "Skipping URL normalization for unparseable legacy file upload record.",
        );
        return rawUrl;
    }
}

// MARK: - Requests

export async function createMultipartFileUpload(
    account: Pick<AuthAccount, "apiKey" | "endpoint">,
    identity: TeamIdentity | undefined,
    fileName: string,
    fileSize: number,
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
    options?: UploadLocalFileOptions,
): Promise<MultipartUploadSession> {
    const response = await requestFileUploadAction(
        "create-multipart-upload",
        account,
        identity,
        {
            fileSize,
            filename: fileName,
            ...(options?.region ? { region: options.region } : {}),
        },
        multipartUploadResponseSchema,
        context,
    );

    return {
        key: response.data.key,
        partSize: response.data.partSize,
        totalParts: response.data.totalParts,
        uploadID: response.data.uploadID,
    };
}

export async function generatePresignedFileUploadPartUrls(
    account: Pick<AuthAccount, "apiKey" | "endpoint">,
    identity: TeamIdentity | undefined,
    session: MultipartUploadSession,
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
    options?: UploadLocalFileOptions,
): Promise<PresignedPartUrl[]> {
    const response = await requestFileUploadAction(
        "generate-presigned-urls",
        account,
        identity,
        {
            key: session.key,
            partNumbers: Array.from(
                { length: session.totalParts },
                (_, index) => index + 1,
            ),
            ...(options?.region ? { region: options.region } : {}),
            uploadID: session.uploadID,
        },
        presignedPartUrlsResponseSchema,
        context,
    );

    return response.data;
}

export async function uploadFileParts(
    file: SliceableBlob,
    session: MultipartUploadSession,
    presignedPartUrls: readonly PresignedPartUrl[],
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
): Promise<UploadedPart[]> {
    const presignedUrlByPartNumber = new Map(
        presignedPartUrls.map(part => [part.partNumber, part.uploadURL]),
    );
    const parts: Array<{ partNumber: number; presignedUrl: string }> = [];

    // Resolve every presigned URL up front so a malformed response fails
    // before any bytes are sent.
    for (let partNumber = 1; partNumber <= session.totalParts; partNumber += 1) {
        const presignedUrl = presignedUrlByPartNumber.get(partNumber);

        if (!presignedUrl) {
            throw new CliUserError("errors.fileUpload.invalidResponse", 1);
        }

        parts.push({ partNumber, presignedUrl });
    }

    // Results come back in part order, which is what the complete request
    // expects, regardless of the order in which uploads finish. Peak memory
    // is bounded by concurrency × partSize because each worker materializes
    // only its own part.
    return await mapWithConcurrency(
        parts,
        fileUploadPartConcurrency,
        async ({ partNumber, presignedUrl }) => {
            const start = (partNumber - 1) * session.partSize;
            const end = Math.min(start + session.partSize, file.size);

            return await uploadFilePart(
                presignedUrl,
                file.slice(start, end),
                partNumber,
                context,
            );
        },
    );
}

/**
 * Uploads one validated local file through the multipart flow and records it
 * in the local upload store, so `oo file list` shows it. Returns the stored
 * record, including the temporary download URL.
 */
export async function uploadLocalFile(
    sourceFile: UploadSourceFile,
    account: Pick<AuthAccount, "apiKey" | "endpoint">,
    identity: TeamIdentity | undefined,
    context: Pick<CliExecutionContext, "fetcher" | "fileUploadStore" | "logger" | "translator">,
    options?: UploadLocalFileOptions,
): Promise<FileUploadRecord> {
    const uploadSession = await createMultipartFileUpload(
        account,
        identity,
        sourceFile.fileName,
        sourceFile.fileSize,
        context,
        options,
    );
    const presignedPartUrls = await generatePresignedFileUploadPartUrls(
        account,
        identity,
        uploadSession,
        context,
        options,
    );
    const uploadedParts = await uploadFileParts(
        sourceFile.file,
        uploadSession,
        presignedPartUrls,
        context,
    );
    const uploadResult = await completeMultipartFileUpload(
        account,
        identity,
        uploadSession,
        uploadedParts,
        context,
        options,
    );
    const uploadedAtMs = Date.now();
    const record: FileUploadRecord = {
        downloadUrl: uploadResult.downloadUrl,
        expiresAtMs: uploadedAtMs + fileUploadExpiresInMs,
        fileName: sourceFile.fileName,
        fileSize: sourceFile.fileSize,
        id: Bun.randomUUIDv7(),
        uploadedAtMs,
    };

    context.fileUploadStore.save(record);

    return record;
}

export async function completeMultipartFileUpload(
    account: Pick<AuthAccount, "apiKey" | "endpoint">,
    identity: TeamIdentity | undefined,
    session: MultipartUploadSession,
    parts: readonly UploadedPart[],
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
    options?: UploadLocalFileOptions,
): Promise<CompleteFileUploadResponse> {
    const response = await requestFileUploadAction(
        "complete-multipart-upload",
        account,
        identity,
        {
            key: session.key,
            parts,
            ...(options?.region ? { region: options.region } : {}),
            uploadID: session.uploadID,
        },
        completeFileUploadResponseSchema,
        context,
    );

    return {
        downloadUrl: normalizeFileUploadDownloadUrl(response.data.downloadURL),
    };
}

export function readFileUploadStatus(
    expiresAtMs: number,
    now: number,
): FileUploadStatus {
    return expiresAtMs <= now ? "expired" : "active";
}

function normalizeFileUploadDownloadUrlValue(rawUrl: string): string {
    return new URL(rawUrl).href;
}

// The file service calls carry the team headers; the presigned part uploads
// go straight to storage and never do (see uploadFilePart).
async function requestFileUploadAction<Value>(
    actionName: string,
    account: Pick<AuthAccount, "apiKey" | "endpoint">,
    identity: TeamIdentity | undefined,
    jsonBody: unknown,
    schema: { parse: (input: unknown) => Value },
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
): Promise<Value> {
    return await requestOo({
        authorization: account.apiKey,
        context,
        errors: { scope: "fileUpload" },
        headers: teamIdentityHeaders(identity),
        host: { endpoint: account.endpoint, service: "fusion-api" },
        jsonBody,
        label: "File upload",
        method: "POST",
        path: `/v1/file-upload/action/${actionName}`,
        schema,
    });
}

async function uploadFilePart(
    presignedUrl: string,
    partData: Blob,
    partNumber: number,
    context: Pick<CliExecutionContext, "fetcher" | "logger" | "translator">,
): Promise<UploadedPart> {
    const uploadPartFetcher = createRetryingFetcher({
        fetcher: context.fetcher,
        logger: context.logger,
        maxRetries: fileUploadPartExtraRetries,
    });

    // Materialize the part into a fresh Uint8Array before handing it to fetch.
    // A BunFile-backed Blob slice can trigger a segfault in Bun's FetchTasklet
    // teardown (Blob.Any.detach) — see crash report referenced in
    // https://github.com/oomol-lab/oo-cli/issues/242. Using an in-memory typed
    // array sidesteps the lazy file-backed code path entirely.
    const partBytes = new Uint8Array(await partData.arrayBuffer());

    const response = await requestOoResponse({
        body: partBytes,
        context: {
            fetcher: uploadPartFetcher,
            logger: context.logger,
            translator: context.translator,
        },
        errors: { scope: "fileUpload" },
        headers: {
            "Content-Type": "application/octet-stream",
        },
        host: { baseUrl: presignedUrl },
        label: "File upload part",
        logFields: {
            common: {
                partNumber,
            },
        },
        method: "PUT",
    });

    const etag = response.headers.get("ETag");
    if (!etag) {
        throw new CliUserError("errors.fileUpload.invalidResponse", 1);
    }

    return {
        etag,
        partNumber,
    };
}
