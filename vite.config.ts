import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { featuredProjects } from "./src/lib/projects";
import { complementaryProjects } from "./src/lib/complementaryProjects";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!
));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: env.VITE_BASE || "/mateus-portfolio/",
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "professional-fallback",
        transformIndexHtml(html) {
          const items = featuredProjects.map(({ name, solution, demoUrl, githubUrl, status }) => {
            const link = demoUrl ?? githubUrl;
            const title = link ? `<a href="${escapeHtml(link)}">${escapeHtml(name)}</a>` : escapeHtml(name);
            return `<li>${title} (${escapeHtml(status)}). ${escapeHtml(solution)}</li>`;
          });
          const complementaryItems = complementaryProjects.map(({ name, summary, technologies, githubUrl }) =>
            `<li><a href="${escapeHtml(githubUrl)}">${escapeHtml(name)}</a>. ${escapeHtml(summary)} ${escapeHtml(technologies.join(" · "))}</li>`,
          );
          return html
            .replace("<!-- project-fallback -->", items.join("\n          "))
            .replace("<!-- complementary-project-fallback -->", complementaryItems.join("\n          "));
        },
      },
    ],
    build: {
      // Three is the known large, lazy-only dependency. Other chunks keep their normal warning threshold.
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.replaceAll("\\", "/").includes("/node_modules/three/")) return "three-engine";
          },
        },
      },
    },
  };
});
