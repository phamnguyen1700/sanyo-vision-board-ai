type ShareFunctionContext = {
  params: { shareId?: string }
  request: Request
  env?: Record<string, string | undefined>
}

export async function onRequest({ params, request, env }: ShareFunctionContext) {
  const shareId = params.shareId
  if (!shareId || !/^[0-9a-f-]{36}$/i.test(shareId)) {
    return new Response('Not found', { status: 404 })
  }

  const apiBaseUrl = (env?.NEXT_PUBLIC_API_BASE_URL || 'https://api.sanyomatnifest.com').replace(/\/$/, '')
  const upstream = await fetch(`${apiBaseUrl}/share/vision-board/${shareId}`, {
    headers: {
      Accept: request.headers.get('Accept') || 'text/html',
    },
  })

  const headers = new Headers(upstream.headers)
  headers.set('cache-control', 'public, max-age=60')

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  })
}
