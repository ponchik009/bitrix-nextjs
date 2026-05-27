# Переопределите при проблемах с Docker Hub (зеркало registry), см. README
ARG NGINX_IMAGE=nginx:1.28
FROM ${NGINX_IMAGE}

LABEL org.opencontainers.image.source="https://github.com/bitrixdock/bitrixdock"

COPY conf/nginx.conf /etc/nginx/
COPY conf/default.conf /etc/nginx/conf.d/
COPY conf/upstream.conf /etc/nginx/conf.d/

RUN usermod -u 1000 www-data

CMD ["nginx"]

EXPOSE 80 443
