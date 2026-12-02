const apiOrigin = process.env.COMPAIR_API_ORIGIN;

if (!apiOrigin) {
  throw new Error("Set COMPAIR_API_ORIGIN to the deployed Express API origin.");
}

const api = new URL(apiOrigin);
if (api.protocol !== "https:" || apiOrigin.replace(/\/$/, "") !== api.origin) {
  throw new Error("COMPAIR_API_ORIGIN must be an HTTPS origin without a path.");
}

export const config = {
  framework: "vite",
  rewrites: [
    { source: "/api/:path*", destination: `${api.origin}/api/:path*` },
    { source: "/comparison", destination: "/index.html" },
  ],
};
