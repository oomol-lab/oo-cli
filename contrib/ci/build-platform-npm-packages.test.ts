import { describe, expect, test } from "bun:test";

import { resolveBuildReleaseVersionFromEnvironment } from "./build-platform-npm-packages.ts";
import { resolveNativeBuildTarget } from "./npm-packages.ts";

describe("build-platform-npm-packages", () => {
    test("keeps both native macOS architectures", () => {
        for (const arch of ["arm64", "x64"]) {
            const runtime = { arch, platform: "darwin" };
            expect(resolveNativeBuildTarget("macos", runtime).id).toBe(`darwin-${arch}`);
            expect(resolveNativeBuildTarget(`darwin-${arch}`, runtime).id).toBe(`darwin-${arch}`);
        }
    });

    test("rejects cross compilation before staging any package", () => {
        const runtime = { arch: "x64", platform: "linux" };
        expect(resolveNativeBuildTarget("linux", runtime).id).toBe("linux-x64-musl");
        for (const selection of ["linux-x64-gnu", "linux-arm64-musl", "macos", "win32-x64"]) {
            expect(() => resolveNativeBuildTarget(selection, runtime)).toThrow("requires a native build");
        }
    });

    test("rejects an empty build target selection", () => {
        expect(() => resolveNativeBuildTarget(undefined)).toThrow(
            "Build target selection is required.",
        );
    });

    test("prefers RELEASE_VERSION when both release env variables are present", () => {
        expect(
            resolveBuildReleaseVersionFromEnvironment({
                BUILD_VERSION: "1.2.2",
                RELEASE_VERSION: "1.2.3",
            }),
        ).toBe("1.2.3");
    });

    test("falls back to BUILD_VERSION for local package staging", () => {
        expect(
            resolveBuildReleaseVersionFromEnvironment({
                BUILD_VERSION: "1.2.3",
            }),
        ).toBe("1.2.3");
    });

    test("returns undefined when no release version override is configured", () => {
        expect(resolveBuildReleaseVersionFromEnvironment({})).toBeUndefined();
    });
});
