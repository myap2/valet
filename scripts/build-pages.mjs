import { cp, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const staging = await mkdtemp(join(tmpdir(), "valet-pages-"));
try {
  for (const entry of ["src", "public", "scripts", "package.json", "tsconfig.json", "next-env.d.ts", "next.config.ts", "vitest.setup.ts"]) {
    await cp(join(root, entry), join(staging, entry), { recursive: true });
  }
  await symlink(resolve(root, "node_modules"), join(staging, "node_modules"), "dir");
  await rm(join(staging, "src/app/api"), { recursive: true });
  const result = spawnSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "build", "--webpack"], {
    cwd: staging,
    stdio: "inherit",
    env: { ...process.env, PAGES_EXPORT: "true", NEXT_PUBLIC_CONTACT_MODE: "email", NEXT_PUBLIC_SITE_URL: "https://redrockvalet.com", SITE_LAUNCH_READY: "true", VERCEL_ENV: "", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Static export failed (${result.status})`);
  await rm(join(root, "out"), { recursive: true, force: true });
  await cp(join(staging, "out"), join(root, "out"), { recursive: true });
  await writeFile(join(root, "out/CNAME"), "redrockvalet.com\n");
  await writeFile(join(root, "out/.nojekyll"), "");
} finally {
  await rm(staging, { recursive: true, force: true });
}
