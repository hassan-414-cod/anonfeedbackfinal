// The live site has no backend until BACKEND_URL points at one. Until then it shows the sample
// projects (see SAMPLE_PREVIEW in lib/api.ts). Set NEXT_PUBLIC_SAMPLE_PROJECTS=1 / 0 to force this on or off.
const noBackend = !process.env.BACKEND_URL || /localhost|127\.0\.0\.1/.test(process.env.BACKEND_URL);
const sampleProjects = process.env.NEXT_PUBLIC_SAMPLE_PROJECTS ?? (process.env.VERCEL && noBackend ? "1" : "0");

/** @type {import("next").NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_SAMPLE_PROJECTS: sampleProjects },
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Old address of the upload form.
  async redirects() {
    return [{ source: "/upload", destination: "/projects?tab=new", permanent: false }];
  },
  // The browser only talks to this origin; /api/* is forwarded to the Express backend.
  async rewrites() {
    const backend = process.env.BACKEND_URL || "http://localhost:4000";
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
  transpilePackages: ['lucide-react'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};
export default nextConfig;
