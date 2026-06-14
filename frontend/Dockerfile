# --- builder stage ---
FROM node:20-alpine AS builder
WORKDIR /app

# Build-time environment variables (passed via --build-arg)
ARG REACT_APP_BACKEND_URL
ARG REACT_APP_BRAND_NAME
ARG REACT_APP_DEFAULT_LANG
ENV REACT_APP_BACKEND_URL=$REACT_APP_BACKEND_URL \
    REACT_APP_BRAND_NAME=$REACT_APP_BRAND_NAME \
    REACT_APP_DEFAULT_LANG=$REACT_APP_DEFAULT_LANG \
    CI=false

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

# --- runtime: static server ---
FROM nginx:1.27-alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
