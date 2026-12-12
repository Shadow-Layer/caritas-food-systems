FROM node:20.20.0-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS build
COPY . .
RUN npm run build

FROM node:20.20.0-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
RUN mkdir -p /var/lib/caritas/media
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/scripts/validate-runtime-env.mjs ./scripts/validate-runtime-env.mjs
COPY --from=build --chown=node:node /app/lib/config/environment.mjs ./lib/config/environment.mjs
RUN chown -R node:node /var/lib/caritas
USER node
EXPOSE 3000
CMD ["sh","-c","node scripts/validate-runtime-env.mjs && node server.js"]
