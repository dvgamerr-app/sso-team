# SSO Team

[![buildx](https://github.com/touno-io/sso-team/actions/workflows/buildx.yml/badge.svg?branch=main)](https://github.com/touno-io/sso-team/actions/workflows/buildx.yml)
![last commit (main)](https://img.shields.io/github/last-commit/touno-io/line-notice/main.svg?style=flat-square)
![MIT](https://img.shields.io/dub/l/vibe-d.svg?style=flat-square)
![Node](https://img.shields.io/badge/node-apline-green?style=flat-square)

Single Sign On for TEAM Touno.io

## Build Setup

```bash
# install dependencies
$ yarn

# serve with hot reload at localhost:8080
$ yarn dev

# build for production and launch server
$ yarn build
$ yarn start
```

Use Node 24.15 or newer on the 24.x LTS line. Runtime overrides use
`NUXT_PUBLIC_BASE_URL`, `NUXT_PUBLIC_SSO_URL`, `NUXT_PUBLIC_SSO_REDIRECT_URL`
and `NUXT_PUBLIC_SSO_APP_ID`. The container listens on port 8080.
