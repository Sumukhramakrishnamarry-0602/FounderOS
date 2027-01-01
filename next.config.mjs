const api = process.env.API_URL ?? "http://127.0.0.1:8000";
export default { devIndicators: false, experimental: { proxyTimeout: 300_000 }, async rewrites() { return [{ source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` }]; } };
