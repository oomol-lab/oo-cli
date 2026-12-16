import { truncate } from "node:fs/promises";

import { join } from "node:path";
import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";

import {
    createCliSandbox,
    createCliSnapshot,
    expectTelemetryFreeOfTeamIdentity,
    readSandboxTelemetryRows,
    toRequest,
    withSharedSqliteDatabase,
    writeAuthFile,
    writeAuthFileWithDefaultTeam,
} from "../../../../__tests__/helpers.ts";
import { SqliteFileUploadStore } from "../../../adapters/store/sqlite-file-upload-store.ts";
import { resolveStorePaths } from "../../../adapters/store/store-path.ts";
import { APP_NAME } from "../../config/app-config.ts";
import {
    parseTelemetryRowPayload,
} from "../../telemetry/outbox.ts";
import { maxFileUploadSizeBytes } from "./shared.ts";

describe("file upload CLI", () => {
    test("supports file upload and persists the uploaded record", async () => {
        const sandbox = await createCliSandbox();
        const databaseFilePath = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        }).databaseFilePath;
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "hello world");

            const requests: Request[] = [];
            const result = await sandbox.run(
                ["file", "upload", localFilePath],
                {
                    fetcher: async (input, init) => {
                        const request = toRequest(input, init);

                        requests.push(request);

                        if (request.url.endsWith("/create-multipart-upload")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: {
                                    key: "file-upload/user-1/file-1/sample.txt",
                                    partSize: 4,
                                    totalParts: 3,
                                    uploadID: "upload-1",
                                },
                            }));
                        }

                        if (request.url.endsWith("/generate-presigned-urls")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: [
                                    {
                                        partNumber: 1,
                                        uploadURL: "https://storage.example.com/upload/1",
                                    },
                                    {
                                        partNumber: 2,
                                        uploadURL: "https://storage.example.com/upload/2",
                                    },
                                    {
                                        partNumber: 3,
                                        uploadURL: "https://storage.example.com/upload/3",
                                    },
                                ],
                            }));
                        }

                        if (request.url.startsWith("https://storage.example.com/upload/")) {
                            const partNumber = request.url.slice(
                                "https://storage.example.com/upload/".length,
                            );

                            return new Response(null, {
                                headers: {
                                    ETag: `"etag-${partNumber}"`,
                                },
                                status: 200,
                            });
                        }

                        if (request.url.endsWith("/complete-multipart-upload")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: {
                                    downloadURL: "https://download.example.com/file-1?signature=abc",
                                },
                            }));
                        }

                        return new Response(null, {
                            status: 200,
                        });
                    },
                },
            );
            const database = new Database(databaseFilePath, {
                strict: true,
            });
            const telemetryPayload = parseTelemetryRowPayload(
                readSandboxTelemetryRows(sandbox)[0]!,
            );

            try {
                expect(createFileUploadSnapshot(result)).toMatchSnapshot();
                const requestUrls = requests.map(request => request.url);

                // Parts upload concurrently, so only their set is stable; the
                // complete request still runs after every part.
                expect(requestUrls.slice(0, 2)).toEqual([
                    "https://fusion-api.oomol.com/v1/file-upload/action/create-multipart-upload",
                    "https://fusion-api.oomol.com/v1/file-upload/action/generate-presigned-urls",
                ]);
                expect(requestUrls.slice(2, 5).sort()).toEqual([
                    "https://storage.example.com/upload/1",
                    "https://storage.example.com/upload/2",
                    "https://storage.example.com/upload/3",
                ]);
                expect(requestUrls[5]).toBe(
                    "https://fusion-api.oomol.com/v1/file-upload/action/complete-multipart-upload",
                );
                expect(requests
                    .filter(request => request.url.startsWith("https://fusion-api.oomol.com/"))
                    .map(request => request.headers.get("Authorization")))
                    .toEqual(["secret-1", "secret-1", "secret-1"]);
                expect(requests[0]?.method).toBe("POST");
                await expect(requests[0]?.json()).resolves.toEqual({
                    fileSize: 11,
                    filename: "sample.txt",
                });
                await expect(requests[1]?.json()).resolves.toEqual({
                    key: "file-upload/user-1/file-1/sample.txt",
                    partNumbers: [1, 2, 3],
                    uploadID: "upload-1",
                });
                await expect(requests[5]?.json()).resolves.toEqual({
                    key: "file-upload/user-1/file-1/sample.txt",
                    parts: [
                        {
                            etag: "\"etag-1\"",
                            partNumber: 1,
                        },
                        {
                            etag: "\"etag-2\"",
                            partNumber: 2,
                        },
                        {
                            etag: "\"etag-3\"",
                            partNumber: 3,
                        },
                    ],
                    uploadID: "upload-1",
                });
                expect(telemetryPayload).toMatchObject({
                    properties: {
                        bytes_total_bucket: "<1KB",
                        command_full: "file.upload",
                        rejected_too_large: false,
                    },
                });
                expect(telemetryPayload?.properties).not.toHaveProperty("file_name");
                expect(telemetryPayload?.properties).not.toHaveProperty("path");
                expect(
                    database.query(
                        [
                            "SELECT",
                            "file_name AS fileName,",
                            "file_size AS fileSize,",
                            "download_url AS downloadUrl,",
                            "expires_at_ms AS expiresAtMs",
                            "FROM uploaded_files",
                        ].join(" "),
                    ).all(),
                ).toEqual([
                    {
                        downloadUrl: "https://download.example.com/file-1?signature=abc",
                        expiresAtMs: expect.any(Number),
                        fileName: "sample.txt",
                        fileSize: 11,
                    },
                ]);
            }
            finally {
                database.close();
            }
        }
        finally {
            await Bun.file(localFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("uses the development fusion-api host for development accounts", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "dev-sample.txt");

        try {
            await writeAuthFile(sandbox, {
                accounts: [
                    {
                        id: "user-1",
                        name: "Alice",
                        apiKey: "secret-1",
                        endpoint: "oomol.dev",
                    },
                ],
            });
            await Bun.write(localFilePath, "dev upload");

            const requests: Request[] = [];
            const result = await sandbox.run(
                ["file", "upload", localFilePath, "--json"],
                {
                    fetcher: async (input, init) => {
                        const request = toRequest(input, init);

                        requests.push(request);

                        if (request.url.endsWith("/create-multipart-upload")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: {
                                    key: "file-upload/user-1/file-1/dev-sample.txt",
                                    partSize: 64,
                                    totalParts: 1,
                                    uploadID: "upload-1",
                                },
                            }));
                        }

                        if (request.url.endsWith("/generate-presigned-urls")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: [
                                    {
                                        partNumber: 1,
                                        uploadURL: "https://storage.example.com/upload/1",
                                    },
                                ],
                            }));
                        }

                        if (request.url.startsWith("https://storage.example.com/upload/")) {
                            return new Response(null, {
                                headers: {
                                    ETag: "\"etag-1\"",
                                },
                                status: 200,
                            });
                        }

                        if (request.url.endsWith("/complete-multipart-upload")) {
                            return new Response(JSON.stringify({
                                success: true,
                                data: {
                                    downloadURL: "https://download.example.com/dev-file?signature=abc",
                                },
                            }));
                        }

                        return new Response(null, {
                            status: 200,
                        });
                    },
                },
            );

            expect(result.exitCode).toBe(0);
            expect(requests
                .filter(request => request.url.includes("/v1/file-upload/action/"))
                .map(request => request.url))
                .toEqual([
                    "https://fusion-api.oomol.dev/v1/file-upload/action/create-multipart-upload",
                    "https://fusion-api.oomol.dev/v1/file-upload/action/generate-presigned-urls",
                    "https://fusion-api.oomol.dev/v1/file-upload/action/complete-multipart-upload",
                ]);
        }
        finally {
            await Bun.file(localFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("supports file upload json output for both --json and --format=json", async () => {
        const sandbox = await createCliSandbox();
        const firstFilePath = join(sandbox.env.HOME!, "sample-json.txt");
        const secondFilePath = join(sandbox.env.HOME!, "sample-format.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(firstFilePath, "json upload");
            await Bun.write(secondFilePath, "format upload");

            let uploadIndex = 0;
            const fetcher = async (input: string | URL | Request, init?: RequestInit) => {
                const request = toRequest(input, init);

                if (request.url.endsWith("/create-multipart-upload")) {
                    uploadIndex += 1;

                    return new Response(JSON.stringify({
                        success: true,
                        data: {
                            key: `file-upload/user-1/file-${uploadIndex}/sample.txt`,
                            partSize: 32,
                            totalParts: 1,
                            uploadID: `upload-${uploadIndex}`,
                        },
                    }));
                }

                if (request.url.endsWith("/generate-presigned-urls")) {
                    return new Response(JSON.stringify({
                        success: true,
                        data: [
                            {
                                partNumber: 1,
                                uploadURL: `https://storage.example.com/upload/${uploadIndex}`,
                            },
                        ],
                    }));
                }

                if (request.url.startsWith("https://storage.example.com/upload/")) {
                    return new Response(null, {
                        headers: {
                            ETag: `"etag-${uploadIndex}"`,
                        },
                        status: 200,
                    });
                }

                if (request.url.endsWith("/complete-multipart-upload")) {
                    return new Response(JSON.stringify({
                        success: true,
                        data: {
                            downloadURL: `https://download.example.com/file-${uploadIndex}?signature=abc`,
                        },
                    }));
                }

                return new Response(null, {
                    status: 200,
                });
            };

            const jsonAliasResult = await sandbox.run(
                ["file", "upload", firstFilePath, "--json"],
                {
                    fetcher,
                },
            );
            const jsonFormatResult = await sandbox.run(
                ["file", "upload", secondFilePath, "--format=json"],
                {
                    fetcher,
                },
            );

            expect({
                jsonAliasResult: createFileUploadJsonSnapshot(jsonAliasResult),
                jsonFormatResult: createFileUploadJsonSnapshot(jsonFormatResult),
            }).toMatchSnapshot();
            expect(JSON.parse(jsonAliasResult.stdout)).toMatchObject({
                downloadUrl: "https://download.example.com/file-1?signature=abc",
                expiresAt: expect.any(String),
                fileName: "sample-json.txt",
                fileSize: 11,
                status: "active",
            });
            expect(JSON.parse(jsonFormatResult.stdout)).toMatchObject({
                downloadUrl: "https://download.example.com/file-2?signature=abc",
                expiresAt: expect.any(String),
                fileName: "sample-format.txt",
                fileSize: 13,
                status: "active",
            });
        }
        finally {
            await Bun.file(firstFilePath).delete();
            await Bun.file(secondFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("stores normalized download URLs before persisting uploaded records", async () => {
        const sandbox = await createCliSandbox();
        const databaseFilePath = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        }).databaseFilePath;
        const uploadedFileName = "\u53051.jpg";
        const localFilePath = join(sandbox.env.HOME!, uploadedFileName);

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "persist me");

            const result = await sandbox.run(
                ["file", "upload", localFilePath, "--json"],
                {
                    fetcher: createSinglePartUploadFetcher({
                        downloadURL: `https://download.example.com/files/${uploadedFileName}`,
                        key: `file-upload/user-1/file-1/${uploadedFileName}`,
                    }),
                },
            );
            const database = new Database(databaseFilePath, {
                strict: true,
            });

            try {
                expect(result.exitCode).toBe(0);
                expect(JSON.parse(result.stdout)).toMatchObject({
                    downloadUrl: "https://download.example.com/files/%E5%8C%851.jpg",
                    fileName: uploadedFileName,
                });
                expect(
                    database.query(
                        [
                            "SELECT",
                            "download_url AS downloadUrl",
                            "FROM uploaded_files",
                        ].join(" "),
                    ).all(),
                ).toEqual([
                    {
                        downloadUrl: "https://download.example.com/files/%E5%8C%851.jpg",
                    },
                ]);
            }
            finally {
                database.close();
            }
        }
        finally {
            await Bun.file(localFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("rejects invalid complete upload download URLs without persisting records", async () => {
        const sandbox = await createCliSandbox();
        const databaseFilePath = resolveStorePaths({
            appName: APP_NAME,
            env: sandbox.env,
            platform: process.platform,
        }).databaseFilePath;
        const localFilePath = join(sandbox.env.HOME!, "invalid-download-url.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "invalid response");

            const result = await sandbox.run(
                ["file", "upload", localFilePath, "--json"],
                {
                    fetcher: createSinglePartUploadFetcher({
                        downloadURL: "not a url with secret-token",
                        key: "file-upload/user-1/file-1/invalid-download-url.txt",
                    }),
                },
            );

            expect(result.exitCode).toBe(1);
            expect(result.stdout).toBe("");
            expect(result.stderr).toContain(
                "The file upload service returned an unsupported response body.",
            );
            await expect(withSharedSqliteDatabase(
                databaseFilePath,
                database => new SqliteFileUploadStore(database).list({ now: 0 }),
            )).resolves.toEqual([]);
        }
        finally {
            await Bun.file(localFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("records rejected too large telemetry without file identity", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "large-upload.bin");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "");
            await truncate(localFilePath, maxFileUploadSizeBytes + 1);

            const result = await sandbox.run(["file", "upload", localFilePath]);
            const telemetryPayload = parseTelemetryRowPayload(
                readSandboxTelemetryRows(sandbox)[0]!,
            );

            expect(result.exitCode).toBe(2);
            expect(telemetryPayload).toMatchObject({
                properties: {
                    bytes_total_bucket: "100MB+",
                    command_full: "file.upload",
                    error_category: "user_error",
                    rejected_too_large: true,
                },
            });
            expect(telemetryPayload?.properties).not.toHaveProperty("file_name");
            expect(telemetryPayload?.properties).not.toHaveProperty("path");
        }
        finally {
            await Bun.file(localFilePath).delete();
            await sandbox.cleanup();
        }
    });

    test("supports file upload command help with the --json alias", async () => {
        const sandbox = await createCliSandbox();

        try {
            const result = await sandbox.run(["file", "upload", "--help"]);

            expect(createCliSnapshot(result)).toMatchSnapshot();
        }
        finally {
            await sandbox.cleanup();
        }
    });
});

describe("file upload team identity", () => {
    test("sends the account default team headers to the file service only", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFileWithDefaultTeam(sandbox, "alice-team", {
                teamId: "team-system-1",
            });
            await Bun.write(localFilePath, "hello world");

            const { requests, result } = await runRecordedUpload(sandbox, [
                "file",
                "upload",
                localFilePath,
            ]);
            const telemetryPayload = readUploadTelemetryPayload(sandbox);

            expect(result.exitCode).toBe(0);
            expect(readTeamHeaders(fileServiceRequests(requests))).toEqual([
                ["alice-team", "team-system-1"],
                ["alice-team", "team-system-1"],
                ["alice-team", "team-system-1"],
            ]);
            // The presigned part upload goes straight to storage and must not
            // leak the team selection outside the OOMOL gateway.
            expect(readTeamHeaders(storageRequests(requests))).toEqual([
                [null, null],
            ]);
            expect(telemetryPayload?.properties).toMatchObject({
                identity_source: "account",
            });
            expectTelemetryFreeOfTeamIdentity(telemetryPayload?.properties, [
                "alice-team",
                "team-system-1",
            ]);
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("uploads under the team given by --team instead of the account default", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFileWithDefaultTeam(sandbox, "alice-team", {
                teamId: "team-system-1",
            });
            await Bun.write(localFilePath, "hello world");

            const { requests, result } = await runRecordedUpload(sandbox, [
                "file",
                "upload",
                localFilePath,
                "--team",
                "acme",
            ]);
            const telemetryPayload = readUploadTelemetryPayload(sandbox);

            expect(result.exitCode).toBe(0);
            expect(readTeamHeaders(fileServiceRequests(requests))).toEqual([
                ["acme", null],
                ["acme", null],
                ["acme", null],
            ]);
            expect(telemetryPayload?.properties).toMatchObject({
                identity_source: "flag",
            });
            expectTelemetryFreeOfTeamIdentity(telemetryPayload?.properties, [
                "acme",
                "alice-team",
            ]);
        }
        finally {
            await sandbox.cleanup();
        }
    });
});

describe("file upload region selection", () => {
    test("forwards normalized --region cn across all multipart file-upload actions", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "hello world");

            const { requests, result } = await runRecordedUpload(sandbox, [
                "file",
                "upload",
                localFilePath,
                "--region",
                "CN",
            ]);

            expect(result.exitCode).toBe(0);

            const apiRequests = fileServiceRequests(requests);
            expect(apiRequests).toHaveLength(3);
            await expect(apiRequests[0]?.json()).resolves.toEqual({
                fileSize: 11,
                filename: "sample.txt",
                region: "cn",
            });
            await expect(apiRequests[1]?.json()).resolves.toEqual({
                key: "file-upload/user-1/file-1/sample.txt",
                partNumbers: [1],
                region: "cn",
                uploadID: "upload-1",
            });
            await expect(apiRequests[2]?.json()).resolves.toEqual({
                key: "file-upload/user-1/file-1/sample.txt",
                parts: [
                    {
                        etag: "\"etag-1\"",
                        partNumber: 1,
                    },
                ],
                region: "cn",
                uploadID: "upload-1",
            });
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("omits region from file-upload requests when --region is not provided", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "hello world");

            const { requests, result } = await runRecordedUpload(sandbox, [
                "file",
                "upload",
                localFilePath,
            ]);

            expect(result.exitCode).toBe(0);
            for (const request of fileServiceRequests(requests)) {
                const body = await request.json() as Record<string, unknown>;
                expect(body).not.toHaveProperty("region");
            }
        }
        finally {
            await sandbox.cleanup();
        }
    });

    test("rejects unsupported --region values before calling the file upload service", async () => {
        const sandbox = await createCliSandbox();
        const localFilePath = join(sandbox.env.HOME!, "sample.txt");

        try {
            await writeAuthFile(sandbox);
            await Bun.write(localFilePath, "hello world");

            const { requests, result } = await runRecordedUpload(sandbox, [
                "file",
                "upload",
                localFilePath,
                "--region",
                "eu",
            ]);

            expect(result.exitCode).toBe(2);
            expect(result.stdout).toBe("");
            expect(result.stderr).toContain("Invalid region: eu. Use global or cn.");
            expect(requests).toEqual([]);
        }
        finally {
            await sandbox.cleanup();
        }
    });
});

async function runRecordedUpload(
    sandbox: Awaited<ReturnType<typeof createCliSandbox>>,
    argv: readonly string[],
): Promise<{
    requests: Request[];
    result: Awaited<ReturnType<typeof sandbox.run>>;
}> {
    const requests: Request[] = [];
    const fetcher = createSinglePartUploadFetcher({
        downloadURL: "https://download.example.com/file-1?signature=abc",
        key: "file-upload/user-1/file-1/sample.txt",
    });
    const result = await sandbox.run([...argv], {
        fetcher: async (input, init) => {
            const request = toRequest(input, init);

            requests.push(request);

            return await fetcher(request);
        },
    });

    return { requests, result };
}

function fileServiceRequests(requests: readonly Request[]): Request[] {
    return requests.filter(request => request.url.startsWith("https://fusion-api.oomol.com/"));
}

function storageRequests(requests: readonly Request[]): Request[] {
    return requests.filter(request => request.url.startsWith("https://storage.example.com/"));
}

function readTeamHeaders(
    requests: readonly Request[],
): Array<[string | null, string | null]> {
    return requests.map(request => [
        request.headers.get("x-oo-team-name"),
        request.headers.get("x-oo-team-id"),
    ]);
}

function readUploadTelemetryPayload(
    sandbox: Awaited<ReturnType<typeof createCliSandbox>>,
) {
    return parseTelemetryRowPayload(
        readSandboxTelemetryRows(sandbox)[0]!,
    );
}

function createSinglePartUploadFetcher(options: {
    readonly downloadURL: string;
    readonly key: string;
}): (input: string | URL | Request, init?: RequestInit) => Promise<Response> {
    return async (input, init) => {
        const request = toRequest(input, init);

        if (request.url.endsWith("/create-multipart-upload")) {
            return new Response(JSON.stringify({
                success: true,
                data: {
                    key: options.key,
                    partSize: 64,
                    totalParts: 1,
                    uploadID: "upload-1",
                },
            }));
        }

        if (request.url.endsWith("/generate-presigned-urls")) {
            return new Response(JSON.stringify({
                success: true,
                data: [
                    {
                        partNumber: 1,
                        uploadURL: "https://storage.example.com/upload/1",
                    },
                ],
            }));
        }

        if (request.url.startsWith("https://storage.example.com/upload/")) {
            return new Response(null, {
                headers: {
                    ETag: "\"etag-1\"",
                },
                status: 200,
            });
        }

        if (request.url.endsWith("/complete-multipart-upload")) {
            return new Response(JSON.stringify({
                success: true,
                data: {
                    downloadURL: options.downloadURL,
                },
            }));
        }

        return new Response(null, {
            status: 200,
        });
    };
}

function createFileUploadSnapshot(
    result: {
        readonly exitCode: number;
        readonly stdout: string;
        readonly stderr: string;
    },
) {
    return createCliSnapshot(result, {
        replacements: [
            createOutputLineReplacement(result.stdout, "  - ID: ", "<UPLOAD_ID>"),
            createOutputLineReplacement(result.stdout, "  - Uploaded at: ", "<UPLOADED_AT>"),
            createOutputLineReplacement(result.stdout, "  - Expires at: ", "<EXPIRES_AT>"),
        ].filter((replacement): replacement is {
            readonly placeholder: string;
            readonly value: string;
        } => replacement !== undefined),
    });
}

function createFileUploadJsonSnapshot(
    result: {
        readonly exitCode: number;
        readonly stdout: string;
        readonly stderr: string;
    },
) {
    const output = JSON.parse(result.stdout) as {
        expiresAt?: string;
        id?: string;
        uploadedAt?: string;
    };

    return createCliSnapshot(result, {
        replacements: [
            createOptionalReplacement("<UPLOAD_ID>", output.id),
            createOptionalReplacement("<EXPIRES_AT>", output.expiresAt),
            createOptionalReplacement("<UPLOADED_AT>", output.uploadedAt),
        ].filter((replacement): replacement is {
            readonly placeholder: string;
            readonly value: string;
        } => replacement !== undefined),
    });
}

function createOutputLineReplacement(
    output: string,
    prefix: string,
    placeholder: string,
) {
    const line = output
        .split("\n")
        .find(candidate => candidate.startsWith(prefix));

    if (line === undefined) {
        return undefined;
    }

    return {
        placeholder,
        value: line.slice(prefix.length),
    };
}

function createOptionalReplacement(
    placeholder: string,
    value: string | undefined,
) {
    if (value === undefined) {
        return undefined;
    }

    return {
        placeholder,
        value,
    };
}
