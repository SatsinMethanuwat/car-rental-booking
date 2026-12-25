/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        // Provider pictures are links to shared Google Drive files
        remotePatterns: [{ protocol: 'https', hostname: 'drive.google.com' }],
    },
};

export default nextConfig;
