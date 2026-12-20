# Stage 1: build the React site
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG APP_VERSION=dev
ENV VITE_APP_VERSION=$APP_VERSION
RUN npm run build

# Stage 2: nginx serves the site and routes the API
FROM nginx:1.28-alpine
ENV USER_SERVICE_URL=http://user-service:5001 \
    MENU_SERVICE_URL=http://menu-service:5002 \
    ORDER_SERVICE_URL=http://order-service:5003
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
