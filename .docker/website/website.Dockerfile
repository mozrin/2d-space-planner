FROM node:24-alpine AS assets
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY vite.config.ts ./
COPY resources ./resources
RUN npm run build

FROM composer:2 AS dependencies
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-progress --optimize-autoloader

FROM php:8.4.28-cli-bookworm
WORKDIR /app
COPY --from=dependencies /app/vendor vendor
COPY composer.json ./
COPY artisan ./
COPY bootstrap/app.php bootstrap/
COPY routes/web.php routes/
COPY public/index.php public/
COPY resources/views resources/views
COPY lang lang
COPY --from=assets /app/public/build public/build
RUN mkdir -p bootstrap/cache storage/framework/views storage/framework/cache storage/framework/sessions storage/logs && chown -R www-data:www-data storage bootstrap/cache
USER www-data
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
