# Static image for the Mailune Astro landing (mailune.app). Same layout as the Pyrlyn static
# image; mailune.app is not in pyrlyn/infra yet. Build context = landings/mailune/build/site:
#   docker build --platform linux/amd64 -f docker/static/Dockerfile \
#     --build-context conf=docker/static -t mailune-landing:<sha12> build/site
#   (run from landings/mailune/ after `mise run build`)
FROM nginx:1.30-alpine
COPY --from=conf default.conf /etc/nginx/conf.d/default.conf
COPY --from=conf security-headers.conf /etc/nginx/security-headers.conf
COPY . /usr/share/nginx/html
