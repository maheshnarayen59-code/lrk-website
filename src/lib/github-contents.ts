/**
 * Minimal GitHub Contents API client for the browser price editor at /admin/.
 *
 * The editor reads and commits ONLY the fixed pricing file path passed in by
 * the caller (content/pricing.json). The owner's fine-grained GitHub token is
 * held in the browser (session storage by default) and sent only to
 * api.github.com.
 */

export type RepoConnection = {
  owner: string;
  repo: string;
  branch: string;
  token: string;
};

export type GithubFile = {
  /** Blob SHA required when updating the file. */
  sha: string;
  text: string;
  htmlUrl: string | null;
};

export type GithubCommitResult = {
  /** New blob SHA of the file after the commit. */
  contentSha: string;
  commitSha: string;
  commitUrl: string | null;
};

export type GitHubErrorKind =
  | "network"
  | "auth"
  | "forbidden"
  | "rate_limit"
  | "not_found"
  | "conflict"
  | "unexpected";

export class GitHubError extends Error {
  readonly kind: GitHubErrorKind;
  readonly status?: number;

  constructor(kind: GitHubErrorKind, message: string, status?: number) {
    super(message);
    this.name = "GitHubError";
    this.kind = kind;
    this.status = status;
  }
}

/** Injectable fetch implementation so the API helpers can be unit tested. */
export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const defaultFetch: FetchLike = (input, init) => fetch(input, init);

const GITHUB_API = "https://api.github.com";
const REPO_PART = /^[A-Za-z0-9_.-]+$/;

/** Parse "owner/repo" (one slash, safe characters only). */
export function parseRepoInput(value: string): { owner: string; repo: string } | null {
  const parts = value.trim().split("/");
  if (parts.length !== 2) return null;
  const [owner, repo] = parts;
  if (!owner || !repo) return null;
  if (owner === "." || owner === ".." || repo === "." || repo === "..") return null;
  if (!REPO_PART.test(owner) || !REPO_PART.test(repo)) return null;
  return { owner, repo };
}

/** Basic branch-name check (Git ref rules; the GitHub API remains the authority). */
export function isValidBranchName(value: string): boolean {
  const branch = value.trim();
  if (!branch || branch.length > 200) return false;
  if (/[\s~^:?*\[\]\\]/.test(branch)) return false;
  if (branch.startsWith("/") || branch.endsWith("/") || branch.startsWith(".")) return false;
  if (branch.includes("//") || branch.includes("..") || branch.includes("@{")) return false;
  if (branch.endsWith(".") || branch.endsWith(".lock")) return false;
  return true;
}

export function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function decodeBase64Utf8(encoded: string): string {
  const binary = atob(encoded.replace(/\s+/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function authHeaders(token: string): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function contentsUrl(
  conn: Pick<RepoConnection, "owner" | "repo" | "branch">,
  path: string,
): string {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${GITHUB_API}/repos/${encodeURIComponent(conn.owner)}/${encodeURIComponent(
    conn.repo,
  )}/contents/${encodedPath}?ref=${encodeURIComponent(conn.branch)}`;
}

function errorForStatus(response: Response, action: "load" | "save"): GitHubError {
  const { status } = response;

  if (status === 401) {
    return new GitHubError(
      "auth",
      "GitHub rejected the token. Check that it is correct and has not expired.",
      status,
    );
  }
  if (status === 403) {
    if (response.headers.get("x-ratelimit-remaining") === "0") {
      return new GitHubError(
        "rate_limit",
        "GitHub’s API rate limit was reached. Wait a few minutes and try again.",
        status,
      );
    }
    return new GitHubError(
      "forbidden",
      "GitHub refused access. The token needs “Contents: Read and write” permission for this repository (and SSO authorisation if your organisation requires it).",
      status,
    );
  }
  if (status === 404) {
    return new GitHubError(
      "not_found",
      action === "load"
        ? "Repository, branch or catalogue files were not found — or the token cannot access it. Check owner/repo, the branch name and the token’s repository access."
        : "GitHub could not find the repository, branch or catalogue files. Check the repository details and token permissions.",
      status,
    );
  }
  if (status === 409 || status === 422) {
    return new GitHubError(
      "conflict",
      "The price file or branch changed on GitHub after you loaded it. Reload the latest file from GitHub, re-apply your changes and publish again.",
      status,
    );
  }
  return new GitHubError(
    "unexpected",
    `GitHub returned an unexpected error (HTTP ${status}). Try again in a moment.`,
    status,
  );
}

async function safeFetch(
  fetchImpl: FetchLike,
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetchImpl(url, init);
  } catch {
    throw new GitHubError(
      "network",
      "Could not reach GitHub. Check your internet connection and try again.",
    );
  }
}

/** Read content/pricing.json from GitHub (returns its text and blob SHA). */
export async function fetchPricingFile(
  conn: RepoConnection,
  path: string,
  fetchImpl: FetchLike = defaultFetch,
): Promise<GithubFile> {
  const response = await safeFetch(fetchImpl, contentsUrl(conn, path), {
    method: "GET",
    headers: authHeaders(conn.token),
    cache: "no-store",
  });
  if (!response.ok) throw errorForStatus(response, "load");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GitHubError("unexpected", "GitHub returned an unreadable response. Try again.");
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new GitHubError("unexpected", "GitHub returned an unexpected file response.");
  }

  const data = payload as Record<string, unknown>;
  if (typeof data.sha !== "string" || typeof data.content !== "string" || data.encoding !== "base64") {
    throw new GitHubError(
      "unexpected",
      "content/pricing.json could not be read through the GitHub API (it may be too large or not a regular file).",
    );
  }

  let text: string;
  try {
    text = decodeBase64Utf8(data.content);
  } catch {
    throw new GitHubError("unexpected", "Could not decode content/pricing.json from GitHub.");
  }

  return {
    sha: data.sha,
    text,
    htmlUrl: typeof data.html_url === "string" ? data.html_url : null,
  };
}

/** Commit an updated content/pricing.json to the connected branch. */
export async function commitPricingFile(
  conn: RepoConnection,
  input: { path: string; text: string; sha: string; message: string },
  fetchImpl: FetchLike = defaultFetch,
): Promise<GithubCommitResult> {
  const encodedPath = input.path.split("/").map(encodeURIComponent).join("/");
  const url = `${GITHUB_API}/repos/${encodeURIComponent(conn.owner)}/${encodeURIComponent(
    conn.repo,
  )}/contents/${encodedPath}`;

  const response = await safeFetch(fetchImpl, url, {
    method: "PUT",
    headers: { ...authHeaders(conn.token), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: input.message,
      content: encodeBase64Utf8(input.text),
      sha: input.sha,
      branch: conn.branch,
    }),
  });
  if (!response.ok) throw errorForStatus(response, "save");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GitHubError("unexpected", "GitHub returned an unreadable response. Try again.");
  }
  if (typeof payload !== "object" || payload === null) {
    throw new GitHubError("unexpected", "GitHub returned an unexpected save response.");
  }

  const data = payload as {
    content?: { sha?: unknown } | null;
    commit?: { sha?: unknown; html_url?: unknown } | null;
  };
  const contentSha = data.content?.sha;
  const commitSha = data.commit?.sha;
  if (typeof contentSha !== "string" || typeof commitSha !== "string") {
    throw new GitHubError("unexpected", "GitHub saved the file but the response was incomplete.");
  }

  return {
    contentSha,
    commitSha,
    commitUrl: typeof data.commit?.html_url === "string" ? data.commit.html_url : null,
  };
}

async function repoRequest(
  conn: RepoConnection,
  path: string,
  action: "load" | "save",
  fetchImpl: FetchLike,
  body?: unknown,
  method = body ? "POST" : "GET",
): Promise<Record<string, unknown>> {
  const url = `${GITHUB_API}/repos/${encodeURIComponent(conn.owner)}/${encodeURIComponent(conn.repo)}/${path}`;
  const response = await safeFetch(fetchImpl, url, {
    method,
    headers: { ...authHeaders(conn.token), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!response.ok) throw errorForStatus(response, action);
  return (await response.json()) as Record<string, unknown>;
}

/** Whether a file already exists in the repository. */
export async function fileExists(
  conn: RepoConnection,
  path: string,
  fetchImpl: FetchLike = defaultFetch,
): Promise<boolean> {
  const response = await safeFetch(fetchImpl, contentsUrl(conn, path), {
    method: "GET",
    headers: authHeaders(conn.token),
    cache: "no-store",
  });
  if (response.status === 404) return false;
  if (!response.ok) throw errorForStatus(response, "save");
  return true;
}

/** Latest commit on the connected branch. */
export async function fetchHeadSha(
  conn: RepoConnection,
  fetchImpl: FetchLike = defaultFetch,
): Promise<string> {
  const ref = await repoRequest(conn, `git/ref/heads/${conn.branch}`, "load", fetchImpl);
  return (ref.object as { sha: string }).sha;
}

/**
 * Commit several files at once on top of `parentSha`, so the host rebuilds only
 * once. Fails with a conflict if the branch has moved since the files were read.
 */
export async function commitFiles(
  conn: RepoConnection,
  input: {
    parentSha: string;
    message: string;
    /** Text files, or binary files as base64. */
    files: Record<string, string | { base64: string }>;
  },
  fetchImpl: FetchLike = defaultFetch,
): Promise<string> {
  const parent = await repoRequest(conn, `git/commits/${input.parentSha}`, "save", fetchImpl);
  const tree = await repoRequest(conn, "git/trees", "save", fetchImpl, {
    base_tree: (parent.tree as { sha: string }).sha,
    tree: Object.entries(input.files).map(([path, content]) => ({
      path,
      mode: "100644",
      type: "blob",
      content: typeof content === "string" ? content : content.base64,
    })),
  });
  const commit = await repoRequest(conn, "git/commits", "save", fetchImpl, {
    message: input.message,
    tree: tree.sha,
    parents: [input.parentSha],
  });
  await repoRequest(
    conn,
    `git/refs/heads/${conn.branch}`,
    "save",
    fetchImpl,
    { sha: commit.sha, force: false },
    "PATCH",
  );
  return commit.sha as string;
}
