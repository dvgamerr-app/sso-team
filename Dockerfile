FROM node:24-alpine

WORKDIR /app
COPY .output ./

ENV NITRO_HOST=0.0.0.0 NITRO_PORT=8080
EXPOSE 8080

CMD ["node", "server/index.mjs"]
