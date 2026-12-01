# Static image for the Pyrlyn Astro landing (pyrlyn.dev), served by the existing Compose stack
# (/opt/sites/web/web, service `landing`). Infra playbook web-landing-production.yml expects
# the tag pyrlyn-landing-kotlin:<sha12>. Build context = landings/pyrlyn/build/site:
#   docker build --platform linux/amd64 -f docker/static/Dockerfile \
#     --build-context conf=docker/static -t pyrlyn-landing-kotlin:<sha12> build/site
#   (run from landings/pyrlyn/ after `mise run build`)
FROM nginx:1.30-alpine
COPY --from=conf default.conf /etc/nginx/conf.d/default.conf
COPY --from=conf security-headers.conf /etc/nginx/security-headers.conf
COPY . /usr/share/nginx/html
