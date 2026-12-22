import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

function parseAllowedHosts(raw?: string): true | string[] {
  const value = (raw || "").trim();
  if (!value || value === "*" || value.toLowerCase() === "all" || value.toLowerCase() === "true") {
    return true;
  }
  return value
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);
}

function parseOptionalPort(raw?: string): number | undefined {
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const allowedHosts = parseAllowedHosts(env.VITE_ALLOWED_HOSTS);
  const devPort = parseOptionalPort(env.VITE_PORT);
  const previewPort = parseOptionalPort(env.VITE_PREVIEW_PORT || env.VITE_PORT);
  const host = env.VITE_HOST ? (env.VITE_HOST === "true" ? true : env.VITE_HOST) : true;

  // Proxy target is managed strictly via .env (VITE_API_PROXY_TARGET or PORT)
  const apiProxyTarget =
    (env.VITE_API_PROXY_TARGET || "").trim() ||
    (env.PORT ? `http://127.0.0.1:${env.PORT}` : "");

  const proxy = apiProxyTarget
    ? {
        "/rest/v1": {
          target: apiProxyTarget,
          changeOrigin: true,
        },
        "/auth/v1": {
          target: apiProxyTarget,
          changeOrigin: true,
        },
        "/functions/v1": {
          target: apiProxyTarget,
          changeOrigin: true,
        },
        "/storage/v1": {
          target: apiProxyTarget,
          changeOrigin: true,
        },
        "/lovable-uploads": {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      }
    : undefined;

  return {
    server: {
      host,
      ...(devPort ? { port: devPort } : {}),
      allowedHosts,
      ...(proxy ? { proxy } : {}),
    },
    preview: {
      host,
      ...(previewPort ? { port: previewPort } : {}),
      allowedHosts,
      ...(proxy ? { proxy } : {}),
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
