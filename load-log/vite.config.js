import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Serves the /api handlers during `vite dev`.
 *
 * In production these run as serverless functions (Vercel picks up /api
 * automatically; Netlify routes to them via netlify.toml). Vite's dev server
 * doesn't know about them, so without this the Strava endpoints 404 locally
 * and the integration can't be developed or tested.
 */
function devApiRoutes() {
  return {
    name: "dev-api-routes",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next();

        const route = req.url.split("?")[0].replace(/\/$/, "");
        const modulePath = `.${route}.js`;

        let handler;
        try {
          const mod = await server.ssrLoadModule(modulePath);
          handler = mod.default;
        } catch {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "not_found", route }));
          return;
        }

        // Collect a JSON body so handlers see req.body like they do in prod.
        let body;
        if (req.method === "POST") {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const raw = Buffer.concat(chunks).toString("utf8");
          try {
            body = raw ? JSON.parse(raw) : undefined;
          } catch {
            body = raw;
          }
        }

        // Minimal Express-ish shims over the raw Node response.
        const shim = {
          status(code) {
            res.statusCode = code;
            return shim;
          },
          json(payload) {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(payload));
            return shim;
          },
          setHeader(k, v) {
            res.setHeader(k, v);
            return shim;
          },
        };

        try {
          await handler({ ...req, body, method: req.method }, shim);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "handler_threw", message: String(err) }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApiRoutes()],
});
