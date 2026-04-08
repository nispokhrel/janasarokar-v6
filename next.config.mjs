

const nextConfig = {
  output: "standalone",
  images: {
    unoptimized: true, // Netlify doesn't support Next.js image optimization natively
  },
  // Generate all static pages at build time
  // 275 MP pages + 310 constitution articles + 48 promises + core pages
  staticPageGenerationTimeout: 300,
};

export default nextConfig;
