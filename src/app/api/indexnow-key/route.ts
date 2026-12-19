import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest): Promise<Response> {
  const expected = process.env.INDEXNOW_KEY
  const queryKey = request.nextUrl.searchParams.get('key')?.replace(/\.txt$/i, '')
  const pathKey = new URL(request.url).pathname.match(/^\/([a-f0-9]{16,64})\.txt$/i)?.[1]
  const key = queryKey || pathKey
  if (!expected || !key || key !== expected) return new Response('Not found', { status: 404 })
  return new Response(expected, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=86400',
    },
  })
}
