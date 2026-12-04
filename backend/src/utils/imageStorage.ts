import { mkdir, unlink } from "node:fs/promises";
import { join } from "node:path";

export const IMAGES_ROOT = join(process.cwd(), "public", "images");
export const UPLOAD_DIR = join(IMAGES_ROOT, "upload");
export const UPLOAD_URL_PREFIX = "/images/upload/";

const SAFE_FILE_NAME = /^[A-Za-z0-9._-]+$/;

export const ensureUploadDir = () => mkdir(UPLOAD_DIR, { recursive: true });

export const sanitizeFileName = (name: string) => {
  const cleaned = name
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/^[.-]+/, "");
  return cleaned || "image";
};

//pathname searh to /images/upload/x.png or legacy /images/x.png
const toLocalImage = (url: string | null | undefined) => {
  if (!url) return null;
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(url, "http://local").pathname);
  } catch {
    return null;
  }

  for (const prefix of [UPLOAD_URL_PREFIX, "/images/"]) {
    if (pathname.startsWith(prefix)) {
      const fileName = pathname.slice(prefix.length);
      return SAFE_FILE_NAME.test(fileName) && !fileName.startsWith(".")
        ? { prefix, fileName } : null;
    }
  }
  return null;
};

// absolute disk path (meaning including your computer haha)
export const toImagePath = (url: string | null | undefined) => {
  const local = toLocalImage(url);
  if (!local) return null;
  return local.prefix === UPLOAD_URL_PREFIX
    ? join(UPLOAD_DIR, local.fileName)
    : join(IMAGES_ROOT, local.fileName);
}

//strip the host so the DB only stores /images/upload/<file>
export const normalizeImageUrl = (url: string | null | undefined) => {
  const local = toLocalImage(url);
  return local ?
    `${local.prefix}${local.fileName}` :
    (url ?? null);
}

//for deletion of images -- never throws, failed unlink must not break the DB request
export const deleteImage = async (url: string | null | undefined) => {
  const path = toImagePath(url);
  if (!path) return false;
  try {
    await unlink(path);
    return true;
  } catch (err: any) {
    if (err?.code !== "ENOENT")
      console.error(`Failed to delete ${path}:`, err);
    return false;
  }
}
