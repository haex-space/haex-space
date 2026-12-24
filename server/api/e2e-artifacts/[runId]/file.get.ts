import { Octokit } from "@octokit/rest";
import JSZip from "jszip";
import { extname } from "node:path";

const REPO_OWNER = "haex-space";
const REPO_NAME = "haex-vault";

/**
 * Types a browser shows but does not run. A pull request can upload any file as
 * an artifact, so everything else is only offered as a download: HTML served
 * from here would run with access to the visitor's marketplace session.
 */
const MEDIA_TYPES: Record<string, string> = {
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

export default defineEventHandler(async (event) => {
  const runId = getRouterParam(event, "runId");
  const query = getQuery(event);
  const filePath = query.path as string;

  if (!runId || !filePath) {
    throw createError({
      statusCode: 400,
      message: "Missing run ID or file path",
    });
  }

  const config = useRuntimeConfig();

  // GitHub requires auth for downloading artifacts, even from public repos
  const octokit = new Octokit({
    auth: config.githubToken,
  });

  try {
    // Get artifacts for this run
    const { data: artifactsData } =
      await octokit.actions.listWorkflowRunArtifacts({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        run_id: parseInt(runId),
      });

    const e2eArtifact = artifactsData.artifacts.find((a) =>
      a.name.startsWith("e2e-artifacts-")
    );

    if (!e2eArtifact) {
      throw createError({
        statusCode: 404,
        message: "No E2E artifacts found",
      });
    }

    // Download the artifact
    const { data: downloadData } = await octokit.actions.downloadArtifact({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      artifact_id: e2eArtifact.id,
      archive_format: "zip",
    });

    // Extract the requested file
    const zip = await JSZip.loadAsync(downloadData as ArrayBuffer);
    const file = zip.file(filePath);

    if (!file) {
      throw createError({
        statusCode: 404,
        message: "File not found in artifact",
      });
    }

    const content = await file.async("nodebuffer");

    const contentType = MEDIA_TYPES[extname(filePath).toLowerCase()];
    if (contentType) {
      setHeader(event, "Content-Type", contentType);
    } else {
      setHeader(event, "Content-Type", "application/octet-stream");
      setHeader(event, "Content-Disposition", "attachment");
    }
    setHeader(event, "X-Content-Type-Options", "nosniff");

    setHeader(event, "Content-Length", content.length);
    setHeader(event, "Cache-Control", "public, max-age=86400");

    return content;
  } catch (error: unknown) {
    if ((error as { statusCode?: number }).statusCode) {
      throw error;
    }
    console.error("[e2e-artifacts] Failed to fetch file:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to fetch file",
    });
  }
});
