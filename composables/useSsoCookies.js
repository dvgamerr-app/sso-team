export function useSsoCookies() {
  const options = {
    path: '/',
    sameSite: 'lax',
    encode: encodeURIComponent,
    decode: decodeURIComponent,
  }
  return {
    token: useCookie('sso.auth', options),
    name: useCookie('sso.app', options),
    id: useCookie('sso.id', options),
  }
}
