export default defineNuxtConfig({
  srcDir: '.',
  ssr: true,
  dir: { public: 'static' },
  devServer: { port: 8080 },
  runtimeConfig: {
    public: {
      baseUrl: process.env.BASE_URL || 'http://localhost:3000',
      ssoUrl: process.env.SSO_BASE_URL || 'http://localhost:8080',
      ssoRedirectURL:
        process.env.SSO_APP_REDIRECT || 'http://localhost:8080/example',
      ssoAppID: process.env.SSO_APP_ID || '',
    },
  },
  app: {
    head: {
      titleTemplate: '%sTEAM TOUNO.io',
      meta: [
        { name: 'description', content: '' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
      script:
        process.env.NODE_ENV === 'production'
          ? [
              {
                src: 'https://static.cloudflareinsights.com/beacon.min.js',
                'data-cf-beacon':
                  '{"token": "fb5b3ae4504f483f8a77f9d83d215c9c"}',
                defer: true,
              },
            ]
          : [],
    },
  },
  css: [
    '~/assets/scss/global.scss',
    '@fortawesome/fontawesome-svg-core/styles.css',
  ],
})
