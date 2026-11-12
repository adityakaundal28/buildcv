# Build CV production image.
# Based on the Playwright image so Chromium and its system libraries (needed for PDF export) are present.
# Keep the tag in step with the playwright-core version in package.json.
# NOTE: written but not yet built on the development machine (Docker was not installed there).

FROM mcr.microsoft.com/playwright:v1.65.0-noble AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM mcr.microsoft.com/playwright:v1.65.0-noble AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev

FROM mcr.microsoft.com/playwright:v1.65.0-noble AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
# Read from disk at runtime: markdown content, AI prompts and the template stylesheet.
COPY --from=build /app/content ./content
COPY --from=build /app/prompts ./prompts
COPY --from=build /app/src/components/templates/templates.css ./src/components/templates/templates.css
USER pwuser
EXPOSE 3000
CMD ["npx", "next", "start"]
