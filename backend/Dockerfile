FROM php:8.2-fpm-alpine

# Install system dependencies, Nginx, CA certs (for TLS MySQL), and PHP extensions for Laravel + MySQL
RUN apk add --no-cache \
    nginx \
    ca-certificates \
    libzip-dev \
    oniguruma-dev \
    curl \
    bash \
    && docker-php-ext-install pdo pdo_mysql mysqli mbstring zip exif pcntl bcmath opcache \
    && update-ca-certificates

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy application files
COPY . .

# Install PHP dependencies
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Configure Nginx (port replaced dynamically at runtime via $PORT)
RUN mkdir -p /run/nginx \
    /var/www/html/storage/framework/cache/data \
    /var/www/html/storage/framework/sessions \
    /var/www/html/storage/framework/views \
    /var/www/html/storage/logs

COPY <<'EOF' /etc/nginx/http.d/default.conf.template
server {
    listen __PORT__;
    server_name _;
    root /var/www/html/public;

    index index.php index.html;

    client_max_body_size 10M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
EOF

COPY <<'EOF' /usr/local/bin/start.sh
#!/usr/bin/env bash
set -e

PORT_TO_USE="${PORT:-8080}"
sed "s/__PORT__/${PORT_TO_USE}/g" /etc/nginx/http.d/default.conf.template > /etc/nginx/http.d/default.conf

if [ -n "${MYSQL_ATTR_SSL_CA_PEM:-}" ]; then
    printf "%s\n" "$MYSQL_ATTR_SSL_CA_PEM" > /tmp/mysql-ca.pem
    export MYSQL_ATTR_SSL_CA=/tmp/mysql-ca.pem
fi

php artisan config:clear
php artisan migrate --force
php artisan db:seed --force
php artisan config:cache
php artisan route:cache

php-fpm -D
exec nginx -g 'daemon off;'
EOF

RUN sed -i 's/\r$//' /usr/local/bin/start.sh \
    && chmod +x /usr/local/bin/start.sh \
    && chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

EXPOSE 8080

CMD ["/usr/local/bin/start.sh"]
