/** @type {import('next').NextConfig} */
const nextConfig = {
  // Só no desenvolvimento: encaminha /api/summary para o servidor Python local
  // (python3 dev_api.py). Em produção a Vercel serve api/summary.py diretamente.
  async rewrites() {
    if (process.env.NODE_ENV === "production") return [];
    return [{ source: "/api/summary", destination: "http://127.0.0.1:8000/api/summary" }];
  },
};
export default nextConfig;
