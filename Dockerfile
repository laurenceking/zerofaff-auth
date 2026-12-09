FROM node:24-bookworm-slim

WORKDIR /usr/src/app

# bcrypt (if no prebuild is available) may need build tooling.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

# Build-time/runtime defaults. Override via .env or docker run -e / --build-arg.
ARG SITE_TITLE=Authentication
ARG LOGIN_URL=
ARG GOOGLE_CLIENT_ID=
ARG APP_BASE_URL=http://localhost:3002
ENV API_HOST=0.0.0.0 \
    API_PORT=3002 \
    NODE_ENV=production \
    SITE_TITLE=$SITE_TITLE \
    LOGIN_URL=$LOGIN_URL \
    GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID \
    APP_BASE_URL=$APP_BASE_URL

RUN npm run build

EXPOSE 3002

# Mount real keys at /usr/src/app/server/keys (private.key/public.key)
CMD ["node", "server/auth.js"]
