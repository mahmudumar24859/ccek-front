/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.ccek.edu.ng",
        pathname: "/media/**",
      },
    ],
  },
  experimental: {
    serverActions: { allowedOrigins: ["https://ccek.edu.ng"] },
  },
};

module.exports = nextConfig;
