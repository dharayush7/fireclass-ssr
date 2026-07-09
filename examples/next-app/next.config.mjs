/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep firebase-admin out of the bundle — it's a server-side native dep.
  serverExternalPackages: ["firebase-admin"],
  // The Fireclass packages are linked from source in this monorepo-style demo.
  transpilePackages: [
    "@dharayush7/fireclass-ssr",
    "@dharayush7/fireclass-js",
    "@dharayush7/fireclass-core",
  ],
};

export default nextConfig;
