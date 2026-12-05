FROM node:24-alpine

WORKDIR /app
COPY --chown=1000:1000 .output ./

ENV NITRO_HOST=0.0.0.0 NITRO_PORT=8080
EXPOSE 8080

USER 1000:1000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:8080/', { signal: AbortSignal.timeout(4000), redirect: 'manual' }).then(r => process.exit(r.status < 500 ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "server/index.mjs"]
