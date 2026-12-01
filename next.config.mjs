/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/a/:path*',
        has: [
          {
            type: 'host',
            value: 'qr-aset-aqis.vercel.app',
          },
        ],
        destination: 'https://inventaris.alaqsyar.sch.id/a/?kode=:path*',
        permanent: true,
      },
      {
        source: '/((?!api/).*)',
        has: [
          {
            type: 'host',
            value: 'qr-aset-aqis.vercel.app',
          },
        ],
        destination: 'https://inventaris.alaqsyar.sch.id/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
