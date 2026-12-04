import { Hono } from "hono";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  UPLOAD_DIR,
  UPLOAD_URL_PREFIX,
  ensureUploadDir,
  sanitizeFileName,
  toImagePath
} from "#/utils/imageStorage";
import { deleteImageIfUnused } from "#/utils/cleanupImages";

export const upload = new Hono()
  .post("/upload", async (c) => {
    const body = await c.req.parseBody();
    const file = body["image"];

    if (!file || typeof file === "string") {
      return c.json({ error: "No file uploaded" }, 400);
    }

    await ensureUploadDir();
    const fileName = `${Date.now()}-${sanitizeFileName(file.name)}`;
    await writeFile(join(UPLOAD_DIR, fileName), Buffer.from(await file.arrayBuffer()));

    return c.json({ url: `${UPLOAD_URL_PREFIX}${fileName}` });
  })

  .delete("/upload", async (c) => {
    const { url } = await c.req.json<{ url?: string }>();
    if (!toImagePath(url)) {
      return c.json({ error: "Not a local image URL" }, 400);
    }
    const deleted = await deleteImageIfUnused(url);
    if (!deleted) {
      return c.json({ error: "Image is still in use or already gone" }, 409);
    }
    return c.json({ success: true });
});
