FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:stable-alpine AS production

COPY --from=build /app/dist /usr/share/nginx/html

COPY <<"EOF" /etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

COPY <<"EOF" /docker-entrypoint.d/40-replace-api-url.sh
#!/bin/sh
if [ -n "$VITE_API_URL" ]; then
    find /usr/share/nginx/html -type f -name "*.html" -exec sed -i "s|__API_URL__|$VITE_API_URL|g" {} +
fi
EOF

RUN chmod +x /docker-entrypoint.d/40-replace-api-url.sh

EXPOSE 80
