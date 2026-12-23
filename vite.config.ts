import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  ROUTE_SEO,
  SITE_ORIGIN,
} from "./src/data/seo";

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function seoStaticRoutesPlugin(): Plugin {
  return {
    name: "axpace-seo-static-routes",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(process.cwd(), "dist");
      const indexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const baseHtml = fs.readFileSync(indexPath, "utf8");

      for (const route of ROUTE_SEO) {
        if (!route.prerenderHtml) continue;
        const canonical = `${SITE_ORIGIN}${route.path}`;
        const titleText = escapeHtmlText(route.title);
        const titleAttr = escapeHtmlAttr(route.title);
        const descAttr = escapeHtmlAttr(route.description);
        const imgAttr = escapeHtmlAttr(route.image ?? DEFAULT_OG_IMAGE);
        const imgAltAttr = escapeHtmlAttr(route.imageAlt ?? DEFAULT_OG_IMAGE_ALT);
        const robotsAttr = escapeHtmlAttr(route.robots ?? "index, follow");
        const ogTypeAttr = escapeHtmlAttr(route.ogType ?? "website");

        let html = baseHtml;
        html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${titleText}</title>`);
        html = html.replace(
          /<meta\s+name="description"[\s\S]*?\/>/,
          `<meta name="description" content="${descAttr}" />`
        );
        html = html.replace(
          /<meta\s+name="robots"[\s\S]*?\/>/,
          `<meta name="robots" content="${robotsAttr}" />`
        );
        html = html.replace(
          /<link\s+rel="canonical"[\s\S]*?\/>/,
          `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`
        );
        html = html.replace(
          /<meta\s+property="og:type"[\s\S]*?\/>/,
          `<meta property="og:type" content="${ogTypeAttr}" />`
        );
        html = html.replace(
          /<meta\s+property="og:url"[\s\S]*?\/>/,
          `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`
        );
        html = html.replace(
          /<meta\s+property="og:title"[\s\S]*?\/>/,
          `<meta property="og:title" content="${titleAttr}" />`
        );
        html = html.replace(
          /<meta\s+property="og:description"[\s\S]*?\/>/,
          `<meta property="og:description" content="${descAttr}" />`
        );
        html = html.replace(
          /<meta\s+property="og:image"[\s\S]*?\/>/,
          `<meta property="og:image" content="${imgAttr}" />`
        );
        html = html.replace(
          /<meta\s+property="og:image:alt"[\s\S]*?\/>/,
          `<meta property="og:image:alt" content="${imgAltAttr}" />`
        );
        html = html.replace(
          /<meta\s+name="twitter:title"[\s\S]*?\/>/,
          `<meta name="twitter:title" content="${titleAttr}" />`
        );
        html = html.replace(
          /<meta\s+name="twitter:description"[\s\S]*?\/>/,
          `<meta name="twitter:description" content="${descAttr}" />`
        );
        html = html.replace(
          /<meta\s+name="twitter:image"[\s\S]*?\/>/,
          `<meta name="twitter:image" content="${imgAttr}" />`
        );
        html = html.replace(
          /<meta\s+name="twitter:image:alt"[\s\S]*?\/>/,
          `<meta name="twitter:image:alt" content="${imgAltAttr}" />`
        );

        const outFile = path.join(distDir, `${route.path.replace(/^\/+/, "")}.html`);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, html, "utf8");
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoStaticRoutesPlugin()],
  server: {
    allowedHosts: ["proposition-macmini.tailaee5ab.ts.net"],
  },
});
