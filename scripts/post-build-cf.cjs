/**
 * Post-build script for Cloudflare Workers deployment.
 * Fixes Windows compatibility issues:
 * 1. Bundles cloudflare/* modules into worker.js (fixes "No such module" error)
 * 2. Patches ?module suffix from wasm imports (Windows filename issue)
 *
 * Usage: node scripts/post-build-cf.js
 * Run AFTER: pnpm build:cf
 * Run BEFORE: wrangler deploy
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OPEN_NEXT = path.join(ROOT, ".open-next");

// Step 1: Bundle cloudflare/* imports into worker.js using esbuild
function bundleWorker() {
  // Find esbuild - it's a transitive dependency
  let esbuild;
  try {
    esbuild = require("esbuild");
  } catch {
    // pnpm hoists differently, try finding it manually
    const glob = require("path");
    const esbuildPath = path.join(ROOT, "node_modules", ".pnpm");
    const dirs = fs.readdirSync(esbuildPath).filter(d => d.startsWith("esbuild@"));
    if (dirs.length > 0) {
      esbuild = require(path.join(esbuildPath, dirs[0], "node_modules", "esbuild"));
    } else {
      console.error("Could not find esbuild");
      process.exit(1);
    }
  }

  console.log("[post-build] Bundling cloudflare/* into worker.js...");
  esbuild.buildSync({
    entryPoints: [path.join(OPEN_NEXT, "worker.js")],
    bundle: true,
    outfile: path.join(OPEN_NEXT, "worker-bundled.js"),
    format: "esm",
    platform: "node",
    external: [
      "./.build/*",
      "./server-functions/*",
      "./middleware/*",
      "./cloudflare/cache-assets-manifest.sql",
    ],
    mainFields: ["module", "main"],
  });

  fs.copyFileSync(
    path.join(OPEN_NEXT, "worker-bundled.js"),
    path.join(OPEN_NEXT, "worker.js")
  );
  fs.unlinkSync(path.join(OPEN_NEXT, "worker-bundled.js"));
  console.log("[post-build] Worker bundled successfully");
}

// Step 2: Patch ?module suffix from wasm imports (Windows compat)
function patchWasmImports() {
  const edgeFile = path.join(
    OPEN_NEXT,
    "server-functions/default/node_modules/next/dist/compiled/@vercel/og/index.edge.js"
  );

  if (!fs.existsSync(edgeFile)) {
    console.log("[post-build] No index.edge.js found, skipping wasm patch");
    return;
  }

  console.log("[post-build] Patching wasm imports...");
  let content = fs.readFileSync(edgeFile, "utf-8");
  content = content
    .replace(/from "\.\/resvg\.wasm\?module"/g, 'from "./resvg.wasm"')
    .replace(/from "\.\/yoga\.wasm\?module"/g, 'from "./yoga.wasm"');
  fs.writeFileSync(edgeFile, content);
  console.log("[post-build] Wasm imports patched");
}

bundleWorker();
patchWasmImports();
console.log("[post-build] Done! Ready for: OPEN_NEXT_DEPLOY=true npx wrangler deploy");
