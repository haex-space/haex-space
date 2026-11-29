import * as fs from "node:fs";
import * as path from "node:path";
import {
  getAssetFilePath,
  loadReleaseMetadata,
} from "../../../utils/release-storage";

export default defineEventHandler(async (event) => {
  // Path format: /api/releases/download/{tag_name}/{asset_name}
  const pathParam = getRouterParam(event, "path", { decode: true });

  if (!pathParam) {
    throw createError({
      statusCode: 400,
      message: "Missing path parameter",
    });
  }

  const separator = pathParam.indexOf("/");
  const tagName = pathParam.slice(0, separator);
  const assetName = pathParam.slice(separator + 1);

  // Only assets recorded in the release metadata are served. Looking the
  // request up there, instead of mapping it onto the file system, rules out
  // directory traversal and half-downloaded files.
  const asset = loadReleaseMetadata()
    .find((r) => r.tag_name === tagName)
    ?.assets.find((a) => a.name === assetName);

  const filePath = asset && getAssetFilePath(tagName, asset.name);

  if (!filePath || !fs.existsSync(filePath)) {
    throw createError({
      statusCode: 404,
      message: "Asset not found",
    });
  }

  // Get file stats
  const stats = fs.statSync(filePath);

  // Determine content type based on extension
  const ext = path.extname(assetName).toLowerCase();
  const contentTypes: Record<string, string> = {
    ".exe": "application/vnd.microsoft.portable-executable",
    ".msi": "application/x-msi",
    ".dmg": "application/x-apple-diskimage",
    ".deb": "application/vnd.debian.binary-package",
    ".rpm": "application/x-rpm",
    ".appimage": "application/x-executable",
    ".apk": "application/vnd.android.package-archive",
    ".zip": "application/zip",
    ".tar": "application/x-tar",
    ".gz": "application/gzip",
  };

  const contentType = contentTypes[ext] || "application/octet-stream";

  // Set headers
  setHeader(event, "Content-Type", contentType);
  setHeader(event, "Content-Length", stats.size);
  setHeader(
    event,
    "Content-Disposition",
    `attachment; filename="${assetName.replaceAll('"', "")}"`
  );
  setHeader(event, "Cache-Control", "public, max-age=31536000, immutable");

  // Stream the file
  const stream = fs.createReadStream(filePath);
  return sendStream(event, stream);
});
