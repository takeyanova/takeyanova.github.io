/**
 * Sync self-hosted Sveltia CMS browser bundle from node_modules to public/admin/vendor/
 * Avoids third-party CDN latency/blocking in mainland China and keeps source maps out of dist/.
 */

import fs from "node:fs";
import path from "node:path";

const srcDir = path.resolve("node_modules/@sveltia/cms/dist");
const destDir = path.resolve("public/admin/vendor");

if (!fs.existsSync(srcDir)) {
	console.error("❌ 未找到 node_modules/@sveltia/cms/dist，请先运行 pnpm install");
	process.exit(1);
}

function copyFiltered(from, to) {
	fs.mkdirSync(to, { recursive: true });
	for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
		if (entry.name.endsWith(".map") || entry.name === "sveltia-cms.mjs") {
			continue;
		}
		const srcPath = path.join(from, entry.name);
		const destPath = path.join(to, entry.name);
		if (entry.isDirectory()) {
			copyFiltered(srcPath, destPath);
		} else {
			fs.copyFileSync(srcPath, destPath);
		}
	}
}

fs.rmSync(destDir, { recursive: true, force: true });
copyFiltered(srcDir, destDir);
console.log("✅ 已同步自托管 Sveltia CMS 资源到 public/admin/vendor/");
