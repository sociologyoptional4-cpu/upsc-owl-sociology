import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'
import { env } from './src/lib/env'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  // Smart paste reads the AI prompt files at runtime; make sure Vercel bundles them with the API routes.
  // Prerendering many DB-backed pages at once exhausted Supabase connections on Vercel; fewer at a time + retry.
  experimental: { staticGenerationMaxConcurrency: 2, staticGenerationRetryCount: 3 },
  outputFileTracingIncludes: { '/api/**': ['./src/pipeline/llm/prompts/**/*'] },
  images: {
    unoptimized: true,
    remotePatterns: [
      ...(env.S3_PUBLIC_URL ? [{ protocol: 'https' as const, hostname: new URL(env.S3_PUBLIC_URL).hostname, pathname: '/storage/v1/object/public/**' }] : []),
      { protocol: 'http' as const, hostname: 'localhost', pathname: '/api/media/file/**' },
      { protocol: 'http' as const, hostname: '127.0.0.1', pathname: '/api/media/file/**' },
    ],
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/assets/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        has: [{ type: 'host', value: '(.*)\\.vercel\\.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      { source: '/(.*)', headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; frame-src 'self' https://www.youtube-nocookie.com https://checkout.razorpay.com https://api.razorpay.com;" },
      ] },
    ]
  },
  async redirects() {
    const blogConsolidations: [string, string][] = [
      ['karl-marx-alienation-gig-economy-upsc', 'karl-marx-historical-materialism-alienation-upsc-sociology'],
      ['emile-durkheim-social-fact-anomie-suicide-upsc', 'emile-durkheim-social-facts-suicide-upsc-sociology-notes'],
      ['max-weber-bureaucracy-ideal-types-upsc', 'max-weber-bureaucracy-protestant-ethic-ideal-types-upsc'],
      ['talcott-parsons-agil-pattern-variables-upsc', 'talcott-parsons-pattern-variables-social-system-upsc-notes'],
      ['robert-k-merton-strain-theory-reference-group-upsc', 'robert-merton-reference-group-anomie-latent-manifest-upsc'],
      ['gh-mead-symbolic-interactionism-self-identity', 'gh-mead-symbolic-interactionism-self-identity-upsc-sociology'],
      ['mn-srinivas-sanskritization-dominant-caste-upsc', 'mn-srinivas-sanskritisation-westernisation-dominant-caste-upsc'],
      ['upsc-sociology-mains-answer-writing-300-plus-framework', 'how-to-score-300-plus-in-upsc-sociology-optional-strategy'],
      ['ig-nou-haralambos-ritzer-best-sociology-booklist-upsc', 'best-sociology-optional-booklist-notes-comparison-upsc'],
    ]
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.sociology4upsc.com' }],
        destination: 'https://sociology4upsc.com/:path*',
        permanent: true,
      },
      ...blogConsolidations.map(([fromSlug, toSlug]) => ({
        source: `/blog/${fromSlug}`,
        destination: `/blog/${toSlug}`,
        permanent: true,
      })),
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:key([a-f0-9]{16,64}).txt',
          destination: '/api/indexnow-key?key=:key',
        },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
