/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000", "agentic-96f99e6c.vercel.app"] }
  }
};

export default nextConfig;
