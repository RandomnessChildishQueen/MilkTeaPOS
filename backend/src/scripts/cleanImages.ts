import { pool } from "#/db/index";
import { cleanupOrphanImages } from "#/utils/cleanupImages";

const apply = process.argv.includes("--apply");
const all = process.argv.includes("--all"); //ignores the 1h grace period

const { orphans } = await cleanupOrphanImages({
  dryRun: !apply,
  minAgeMs: all ? 0 : 60 * 60 * 1000,
});
for (const file of orphans)
  console.log(`  ${apply ? "deleted" : "would delete"} : ${file}`);
if (!apply)
  console.log("Dry run. Re-run with --apply to delete.");

await pool.end();
