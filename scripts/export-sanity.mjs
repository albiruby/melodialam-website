/**
 * Export both Sanity datasets, assets included.
 *
 * Why: the content lives in a service we do not back up ourselves. A wrong
 * delete in the Studio, or a bad migration, would otherwise be final — the
 * site would fall back to the static copy in `lib/content-fallback.ts`, which
 * is deliberately not a mirror of the current content.
 *
 * What it writes: one gzipped tarball per dataset into `backups/<date>/`, using
 * Sanity's own `datasets export`. That command downloads the image and file
 * binaries as well as the documents, so the archive can actually be imported
 * back. A documents-only NDJSON export would restore rows with broken art.
 *
 * The folder is gitignored: the `submissions` export holds the demo queue and
 * the manager contacts, so it must never be committed.
 *
 * Requirements:
 *  - `SANITY_API_READ_TOKEN` in `.env` (or the environment).
 *  - The Studio checkout next door (`../melodialam-sanity`), or
 *    `SANITY_STUDIO_DIR` pointing at it. The CLI that ships with the Studio
 *    does the export; the website repo does not carry a second copy.
 *
 * Run it with `npm run backup`, then move the folder somewhere off this
 * machine — a backup on the same disk as the project is not a backup.
 *
 * Restore drill (use a throwaway dataset, never `production`):
 *
 *   sanity datasets create restore-test --visibility private
 *   sanity datasets import backups/<date>/production.tar.gz restore-test --replace
 *   sanity datasets delete restore-test --force
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const PROJECT_ID = "03sgar5q";
const DATASETS = ["production", "submissions"];

const envPath = path.join(process.cwd(), ".env");
const fileToken = fs.existsSync(envPath)
  ? fs.readFileSync(envPath, "utf8").match(/^SANITY_API_READ_TOKEN=(.*)$/m)?.[1]?.trim()
  : undefined;
const token = process.env.SANITY_API_READ_TOKEN ?? fileToken;

if (!token) {
  console.error("SANITY_API_READ_TOKEN tidak ditemukan. Isi .env lalu jalankan lagi.");
  process.exit(1);
}

const studioDir = process.env.SANITY_STUDIO_DIR
  ? path.resolve(process.env.SANITY_STUDIO_DIR)
  : path.resolve(process.cwd(), "..", "melodialam-sanity");
const cli = path.join(studioDir, "node_modules", "sanity", "bin", "sanity");

if (!fs.existsSync(cli)) {
  console.error(
    [
      "CLI Sanity tidak ditemukan di:",
      `  ${cli}`,
      "Letakkan checkout Studio di ../melodialam-sanity, atau set SANITY_STUDIO_DIR.",
      "Backup penuh butuh CLI karena harus mengunduh aset, bukan hanya dokumen.",
    ].join("\n"),
  );
  process.exit(1);
}

const date = new Date().toISOString().slice(0, 10);
const outDir = path.join(process.cwd(), "backups", date);
fs.mkdirSync(outDir, { recursive: true });

let failed = 0;

for (const dataset of DATASETS) {
  const file = path.join(outDir, `${dataset}.tar.gz`);
  process.stdout.write(`${dataset.padEnd(12)} … `);

  const result = spawnSync(
    process.execPath,
    [cli, "datasets", "export", dataset, file, "--overwrite", "--project", PROJECT_ID],
    {
      cwd: studioDir,
      env: { ...process.env, SANITY_AUTH_TOKEN: token },
      encoding: "utf8",
    },
  );

  if (result.status !== 0) {
    console.log("GAGAL");
    const detail = (result.stderr || result.stdout || "").trim().split("\n").slice(-6).join("\n");
    if (detail) console.error(detail);
    failed++;
    continue;
  }

  const size = (fs.statSync(file).size / 1024 / 1024).toFixed(1);
  console.log(`${size} MB → ${path.relative(process.cwd(), file)}`);
}

console.log(
  failed
    ? `\n${failed} dataset gagal.`
    : `\nSelesai. Pindahkan ${path.relative(process.cwd(), outDir)} ke luar mesin ini.`,
);
process.exit(failed ? 1 : 0);
