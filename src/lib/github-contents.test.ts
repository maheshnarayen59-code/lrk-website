import { describe, expect, it } from "vitest";
import {
  commitFiles,
  GitHubError,
  commitPricingFile,
  decodeBase64Utf8,
  encodeBase64Utf8,
  fetchPricingFile,
  fileExists,
  isValidBranchName,
  parseRepoInput,
  type FetchLike,
  type RepoConnection,
} from "@/lib/github-contents";

const conn: RepoConnection = {
  owner: "lrk-owner",
  repo: "lrk-website",
  branch: "main",
  token: "github_pat_test_token",
};

const pricingText = '{\n  "samplePricing": true,\n  "prices": {}\n}\n';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function recordingFetch(response: Response) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fetchImpl: FetchLike = async (url, init) => {
    calls.push({ url, init });
    return response;
  };
  return { calls, fetchImpl };
}

describe("parseRepoInput", () => {
  it("accepts owner/repo input and trims whitespace", () => {
    expect(parseRepoInput("  lrk-owner/lrk-website  ")).toEqual({
      owner: "lrk-owner",
      repo: "lrk-website",
    });
    expect(parseRepoInput("a.b/c_d-e.1")).toEqual({ owner: "a.b", repo: "c_d-e.1" });
  });

  it("rejects missing, extra or unsafe parts", () => {
    for (const value of [
      "",
      "owner",
      "owner/",
      "/repo",
      "owner/repo/extra",
      "owner /repo",
      "own er/repo",
      "../repo",
      "owner/..",
      "./repo",
      "owner/re po",
      "owner/repo?x=1",
    ]) {
      expect(parseRepoInput(value), JSON.stringify(value)).toBeNull();
    }
  });
});

describe("isValidBranchName", () => {
  it("accepts common branch names", () => {
    for (const branch of ["main", "master", "production", "release/2026-01", "feature_v2"]) {
      expect(isValidBranchName(branch), branch).toBe(true);
    }
  });

  it("rejects empty, spaced and unsafe ref names", () => {
    for (const branch of [
      "",
      "   ",
      "my branch",
      "a..b",
      "a//b",
      "/main",
      "main/",
      ".hidden",
      "main.",
      "main.lock",
      "bad~1",
      "bad^1",
      "bad:1",
      "bad?1",
      "bad*1",
      "bad[1",
      "bad\\1",
      "x".repeat(201),
    ]) {
      expect(isValidBranchName(branch), JSON.stringify(branch)).toBe(false);
    }
  });
});

describe("base64 helpers", () => {
  it("round-trips UTF-8 text including the rupee sign and dashes", () => {
    const text = '{\n  "note": "₹2,499 – sample — price"\n}\n';
    const encoded = encodeBase64Utf8(text);
    expect(encoded).not.toMatch(/[^\x00-\x7F]/);
    expect(decodeBase64Utf8(encoded)).toBe(text);
  });

  it("handles large payloads that exceed the spread-argument limit", () => {
    const text = "₹ ".repeat(40_000);
    expect(decodeBase64Utf8(encodeBase64Utf8(text))).toBe(text);
  });
});

describe("fetchPricingFile", () => {
  it("reads and decodes content/pricing.json with the token and branch ref", async () => {
    const { calls, fetchImpl } = recordingFetch(
      jsonResponse({
        sha: "blob-sha-1",
        content: encodeBase64Utf8(pricingText),
        encoding: "base64",
        html_url: "https://github.com/lrk-owner/lrk-website/blob/main/content/pricing.json",
      }),
    );

    const file = await fetchPricingFile(conn, "content/pricing.json", fetchImpl);
    expect(file).toEqual({
      sha: "blob-sha-1",
      text: pricingText,
      htmlUrl: "https://github.com/lrk-owner/lrk-website/blob/main/content/pricing.json",
    });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      "https://api.github.com/repos/lrk-owner/lrk-website/contents/content/pricing.json?ref=main",
    );
    expect(calls[0].init?.method).toBe("GET");
    expect(calls[0].init?.cache).toBe("no-store");
    const headers = calls[0].init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer github_pat_test_token");
    expect(headers.Accept).toBe("application/vnd.github+json");
    expect(headers["X-GitHub-Api-Version"]).toBe("2022-11-28");
  });

  it("does not wrap content with surrounding whitespace", async () => {
    const wrapped = `${encodeBase64Utf8(pricingText).replace(/(.{60})/g, "$1\n")}\n`;
    const { fetchImpl } = recordingFetch(
      jsonResponse({ sha: "sha", content: wrapped, encoding: "base64" }),
    );
    const file = await fetchPricingFile(conn, "content/pricing.json", fetchImpl);
    expect(file.text).toBe(pricingText);
    expect(file.htmlUrl).toBeNull();
  });

  it("maps HTTP failures to typed, actionable errors", async () => {
    const cases: Array<[Response, string]> = [
      [jsonResponse({ message: "Bad credentials" }, 401), "auth"],
      [jsonResponse({ message: "Forbidden" }, 403), "forbidden"],
      [
        jsonResponse({ message: "API rate limit exceeded" }, 403, { "x-ratelimit-remaining": "0" }),
        "rate_limit",
      ],
      [jsonResponse({ message: "Not Found" }, 404), "not_found"],
      [jsonResponse({ message: "Server error" }, 500), "unexpected"],
    ];
    for (const [response, kind] of cases) {
      const { fetchImpl } = recordingFetch(response);
      const error = await fetchPricingFile(conn, "content/pricing.json", fetchImpl).catch(
        (caught: unknown) => caught,
      );
      expect(error, kind).toBeInstanceOf(GitHubError);
      expect((error as GitHubError).kind, kind).toBe(kind);
      expect((error as GitHubError).status).toBe(response.status);
    }
  });

  it("turns network failures and unreadable responses into GitHubError", async () => {
    const network: FetchLike = async () => {
      throw new TypeError("Failed to fetch");
    };
    await expect(fetchPricingFile(conn, "content/pricing.json", network)).rejects.toMatchObject({
      name: "GitHubError",
      kind: "network",
    });

    const notJson = async () => new Response("<html>oops</html>", { status: 200 });
    await expect(fetchPricingFile(conn, "content/pricing.json", notJson)).rejects.toMatchObject({
      kind: "unexpected",
    });

    const notAFile = async () => jsonResponse([{ name: "pricing.json" }]);
    await expect(fetchPricingFile(conn, "content/pricing.json", notAFile)).rejects.toMatchObject({
      kind: "unexpected",
    });

    const wrongEncoding = async () => jsonResponse({ sha: "s", content: "{}", encoding: "utf-8" });
    await expect(
      fetchPricingFile(conn, "content/pricing.json", wrongEncoding),
    ).rejects.toMatchObject({ kind: "unexpected" });
  });
});

describe("commitPricingFile", () => {
  const updatedText = '{\n  "samplePricing": false,\n  "prices": {}\n}\n';

  it("PUTs the encoded file with blob sha, branch and message to the contents API", async () => {
    const { calls, fetchImpl } = recordingFetch(
      jsonResponse(
        {
          content: { sha: "new-blob-sha" },
          commit: {
            sha: "commit-sha-1234567",
            html_url: "https://github.com/lrk-owner/lrk-website/commit/commit-sha-1234567",
          },
        },
        200,
      ),
    );

    const result = await commitPricingFile(
      conn,
      {
        path: "content/pricing.json",
        text: updatedText,
        sha: "old-blob-sha",
        message: "LRK admin: 2 prices updated",
      },
      fetchImpl,
    );

    expect(result).toEqual({
      contentSha: "new-blob-sha",
      commitSha: "commit-sha-1234567",
      commitUrl: "https://github.com/lrk-owner/lrk-website/commit/commit-sha-1234567",
    });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      "https://api.github.com/repos/lrk-owner/lrk-website/contents/content/pricing.json",
    );
    expect(calls[0].init?.method).toBe("PUT");
    const headers = calls[0].init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer github_pat_test_token");
    expect(headers["Content-Type"]).toBe("application/json");
    const body = JSON.parse(String(calls[0].init?.body));
    expect(body).toEqual({
      message: "LRK admin: 2 prices updated",
      content: encodeBase64Utf8(updatedText),
      sha: "old-blob-sha",
      branch: "main",
    });
  });

  it("reports a conflicting edit as a conflict error", async () => {
    const { fetchImpl } = recordingFetch(jsonResponse({ message: "sha mismatch" }, 409));
    await expect(
      commitPricingFile(
        conn,
        { path: "content/pricing.json", text: updatedText, sha: "old", message: "m" },
        fetchImpl,
      ),
    ).rejects.toMatchObject({ kind: "conflict", status: 409 });
  });

  it("rejects incomplete success responses", async () => {
    const missingCommit = recordingFetch(jsonResponse({ content: { sha: "x" } }));
    await expect(
      commitPricingFile(
        conn,
        { path: "content/pricing.json", text: updatedText, sha: "old", message: "m" },
        missingCommit.fetchImpl,
      ),
    ).rejects.toMatchObject({ kind: "unexpected" });

    const notJson = recordingFetch(new Response("ok", { status: 200 }));
    await expect(
      commitPricingFile(
        conn,
        { path: "content/pricing.json", text: updatedText, sha: "old", message: "m" },
        notJson.fetchImpl,
      ),
    ).rejects.toMatchObject({ kind: "unexpected" });
  });
});

describe("commitFiles", () => {
  it("writes all files in one commit and moves the branch without forcing", async () => {
    const calls: Array<{ url: string; method?: string; body?: string }> = [];
    const replies = [{ tree: { sha: "base-tree" } }, { sha: "new-tree" }, { sha: "new-commit" }, {}];
    const sha = await commitFiles(
      { owner: "o", repo: "r", branch: "main", token: "t" },
      { parentSha: "parent", message: "m", files: { "a.json": "1", "b.json": "2" } },
      async (url, init) => {
        calls.push({ url, method: init?.method, body: init?.body as string });
        return new Response(JSON.stringify(replies[calls.length - 1]));
      },
    );
    expect(sha).toBe("new-commit");
    expect(calls.map((call) => call.method)).toEqual(["GET", "POST", "POST", "PATCH"]);
    expect(JSON.parse(calls[1].body!).tree).toHaveLength(2);
    expect(JSON.parse(calls[3].body!)).toEqual({ sha: "new-commit", force: false });
  });

  it("writes binary files as base64 blobs in the same commit", async () => {
    const calls: Array<{ url: string; method?: string; body?: string }> = [];
    const replies = [{ tree: { sha: "base-tree" } }, { sha: "new-tree" }, { sha: "new-commit" }, {}];
    await commitFiles(
      { owner: "o", repo: "r", branch: "main", token: "t" },
      {
        parentSha: "parent",
        message: "m",
        files: {
          "content/products.json": "[]",
          "public/images/products/new.webp": { base64: "UklGRg==" },
        },
      },
      async (url, init) => {
        calls.push({ url, method: init?.method, body: init?.body as string });
        return new Response(JSON.stringify(replies[calls.length - 1]));
      },
    );
    expect(JSON.parse(calls[1].body!).tree).toEqual([
      { path: "content/products.json", mode: "100644", type: "blob", content: "[]" },
      {
        path: "public/images/products/new.webp",
        mode: "100644",
        type: "blob",
        content: "UklGRg==",
      },
    ]);
  });
});

describe("fileExists", () => {
  it("reports whether a file is already in the repository at the requested ref", async () => {
    const found = recordingFetch(jsonResponse({ sha: "exists" }));
    await expect(
      fileExists({ ...conn, branch: "abc123" }, "public/images/products/a.webp", found.fetchImpl),
    ).resolves.toBe(true);
    expect(found.calls[0].url).toBe(
      "https://api.github.com/repos/lrk-owner/lrk-website/contents/public/images/products/a.webp?ref=abc123",
    );

    const missing = recordingFetch(jsonResponse({ message: "Not Found" }, 404));
    await expect(
      fileExists(conn, "public/images/products/a.webp", missing.fetchImpl),
    ).resolves.toBe(false);

    const broken = recordingFetch(jsonResponse({ message: "Server error" }, 500));
    await expect(
      fileExists(conn, "public/images/products/a.webp", broken.fetchImpl),
    ).rejects.toMatchObject({ kind: "unexpected" });
  });
});
