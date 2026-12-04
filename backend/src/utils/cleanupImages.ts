//this is a helper function to clear up unused image clutter on the /images folder
import { readdir, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import { db } from "#/db/index";
import { addonsTable, flavorsTable } from "#/db/schema";
import { IMAGES_ROOT, UPLOAD_DIR, deleteImage, toImagePath } from "./imageStorage";

export const fetchReferencedImagePaths = async () => {
  const [flavorRows, addonRows] = await Promise.all([
    db.select({ images_url: flavorsTable.image_url })
      .from(flavorsTable),
    db.select({ images_url: addonsTable.image_url })
      .from(addonsTable),
  ]);

  const paths = new Set<string>();
  for (const row of [...flavorRows, ...addonRows]) {
    const path = toImagePath(row.images_url);
    if (path) paths.add(path);
  }
  return paths
}

//deletes image if not used by any flavor/add-on addonRow
export const deleteImageIfUnused = async (url: string | null | undefined) => {
  const path = toImagePath(url);
  if (!path) return false;
  const referenced = await fetchReferencedImagePaths();
  if (referenced.has(path)) return false;
  return deleteImage(url);
}

const listFiles = async (dir: string) => {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries.filter((e) => e.isFile()).map((e) => join(dir, e.name));
  } catch (err: any) {
    if (err?.code === "ENOENT") return [];
    throw err;
  }
};

export const cleanupOrphanImages = async({
  dryRun = true,
  minAgeMs = 60 * 60 * 1000
}: { dryRun?: boolean; minAgeMs?: number } = {}) => {
  const referenced = await fetchReferencedImagePaths();
  const files = [...(await
    listFiles(UPLOAD_DIR)), ...(await
      listFiles(IMAGES_ROOT))];

  const now = Date.now();
  const orphans: string[] = [];
  let kept = 0;

  for (const file of files) {
    if (referenced.has(file) || now -
      (await stat(file)).mtimeMs < minAgeMs)
    {
      kept++;
      continue;
    }
    orphans.push(file);
  }

  if (!dryRun) {
    for (const file of orphans) {
      try {
        await unlink(file);
      } catch (err: any) {
        if (err?.code !== "ENOENT")
          console.error(`Faile dto delee ${file}:`, err);
      }
    }
  }

  console.log(`[images] ${dryRun ? "would delete" : "deleted"}
    ${orphans.length} unused image(s), kept ${kept}`,);
  return { kept, orphans };
}
