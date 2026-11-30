import type { MetadataRoute } from 'next'
import { getServerSideURL } from '@/lib/url'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ['Googlebot', 'Bingbot'], allow: '/', disallow: ['/admin', '/api', '/search', '/login', '/account'] },
      {
        userAgent: ['GPTBot', 'CCBot', 'Bytespider', 'ClaudeBot', 'Amazonbot'],
        disallow: '/',
      },
      { userAgent: ['SerpstatBot', 'SemrushBot', 'AhrefsBot', 'MJ12bot', 'DotBot', 'DataForSeoBot'], disallow: '/' },
      { userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot'], allow: '/', disallow: ['/admin', '/api', '/search', '/login', '/account'] },
      { userAgent: 'GoogleOther', disallow: '/' },
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/search', '/login', '/account'] },
    ],
    sitemap: new URL('/sitemap.xml', getServerSideURL()).toString(),
  }
}
