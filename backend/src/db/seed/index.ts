import { access, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { eq, ilike, or } from "drizzle-orm";
import { db, pool } from "#/db/index";
import { addonsTable, flavorsTable, variantsTable } from "#/db/schema";
import { UPLOAD_DIR, UPLOAD_URL_PREFIX, ensureUploadDir } from "#utils/imageStorage";
import { flavorService } from "#services/flavorsServices";
import { seedAddons, seedFlavors } from "./data";
import { resolveTxt } from "node:dns/promises";

const dryRun = process.argv.includes("--dry-run");
const SEED_IMAGES_DIR = join(dirname(fileURLToPath(import.meta.url)), "images");

const stats = {
  flavors: { inserted: 0, skipped: 0 },
  variants: { inserted: 0, skipped: 0 },
  addons: { inserted: 0, skipped: 0 },
}

const copySeedImage = async (image?: string) => {
  if (!image) return null;
  const fileName = `seed-${image}`;
  const dest = join(UPLOAD_DIR, fileName);
  if (!dryRun) {
    try {
      await access(dest);
    } catch {
      await copyFile(join(SEED_IMAGES_DIR, image), dest);
    }
  }
  return `${UPLOAD_URL_PREFIX}${fileName}`;
};

const seedFlavorRows = async () => {
  for (const f of seedFlavors) {
    const [existing] = await db
      .select({ flavor_id: flavorsTable.flavor_id })
      .from(flavorsTable)
      .where(
        or(
          eq(flavorsTable.flavor_id, f.flavor_id),

          ilike(flavorsTable.flavor_name, f.flavor_name.trim()),
        ),
      );

    const flavorId = existing?.flavor_id ?? f.flavor_id;
    const variants = f.sizes.map((s) =>
    ({
      variant_id: flavorService.generateVariantId(s.size, flavorId),
      flavor_id: flavorId,
      size: s.size,
      base_price: s.base_price,
      in_stock: true,
    }));

    if (existing) {
      stats.flavors.skipped++;
      console.log(` skip flavor ${f.flavor_name} (${flavorId})`);
    } else {
      console.log(` insert flavor ${f.flavor_name} (${flavorId})`);
    }

    if (dryRun) continue;

    const image_url = existing ? null : await copySeedImage(f.image);

    await db.transaction(async (tx) => {
      if (!existing) {
        await tx.insert(flavorsTable).values({
          flavor_id: flavorId,
          flavor_name: f.flavor_name.trim(),
          in_stock: f.in_stock ?? true,
          image_url,
        });
        stats.flavors.inserted++;
      }
      const inserted = await tx
        .insert(variantsTable)
        .values(variants)
        .onConflictDoNothing()
        .returning({ id: variantsTable.variant_id });
      stats.variants.inserted += inserted.length;
      stats.variants.skipped += variants.length - inserted.length;
    });
  }
};

const seedAddonRows = async () => {
  for (const a of seedAddons) {
    const [existing] = await db
      .select({ addon_id: addonsTable.addon_id })
      .from(addonsTable)
      .where(
        or(
          eq(addonsTable.addon_id, a.addon_id),
          ilike(addonsTable.addon_name, a.addon_name.trim()),
        ),
      );

    if (existing) {
      stats.addons.skipped++;
      console.log(`  skip   addon ${a.addon_name} (${existing.addon_id})`);
      continue;
    }

    console.log(`  insert addon ${a.addon_name} (${a.addon_id})`);
    if (dryRun) continue;

    await db.insert(addonsTable).values({
      addon_id: a.addon_id,
      addon_name: a.addon_name.trim(),
      price: a.price,
      in_stock: a.in_stock ?? true,
      image_url: await copySeedImage(a.image),
    });
    stats.addons.inserted++;
  }
};

try {
  await ensureUploadDir();
  console.log(dryRun ? "[seed] dry run, nothing will be written" : "[seed] seeding");
  await seedFlavorRows();
  await seedAddonRows();
  if (!dryRun) {
    for (const [table, s] of Object.entries(stats))
      console.log(`[seed] ${table}: ${s.inserted} inserted, ${s.skipped} skipped`);
  }
} catch (err) {
  console.error("[seed] failed:", err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
