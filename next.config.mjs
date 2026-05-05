 /** @type {import('next').NextConfig} */
 const nextConfig = {
   reactStrictMode: true,
   poweredByHeader: false,
  /** Evita 404: navegadores pedem /favicon.ico; o projeto usa `app/icon.svg`. */
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
  /** Evita duplicar o pacote `mongoose` no bundle (modelos vs connect — aggregate antes da conexão). */
  serverExternalPackages: ["mongoose"],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600,
    deviceSizes: [320, 640, 1080, 1920],
    imageSizes: [16, 32, 64, 128, 256, 384],
    disableStaticImages: false,
    unoptimized: false, // Mantém otimização para URLs externas
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'i.pravatar.cc' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'randomuser.me' },
    ],
  },
   experimental: {
     serverActions: {},
   },
 };

 export default nextConfig;
