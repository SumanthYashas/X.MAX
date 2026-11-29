/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    'ais-dev-bslozzzj72ajb66kbn3jsz-884331995795.asia-northeast1.run.app',
    'ais-pre-bslozzzj72ajb66kbn3jsz-884331995795.asia-northeast1.run.app',
    '**.run.app',
    '**.googleusercontent.com',
    '**.google.com',
    '127.0.0.1',
    '0.0.0.0',
  ],
  output: 'export',
  distDir: 'dist',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
