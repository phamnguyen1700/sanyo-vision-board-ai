/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  typedRoutes: true,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.1.8"],
};

export default nextConfig;
