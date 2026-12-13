# ============================================================
# MARVEL HUB — Imagem de produção (site estático + nginx)
# Padrão: contexto/DEPLOY.md (imagem enxuta, não-root,
# healthcheck, build auto-validado pelos testes)
# ============================================================

# Estágio 1: suíte de testes — o build FALHA se os testes falharem
FROM node:22-alpine AS test
WORKDIR /app
COPY js ./js
COPY tests ./tests
RUN node tests/run-tests.js

# Estágio 2: runtime nginx não-root (porta 8080)
FROM nginxinc/nginx-unprivileged:alpine

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html privacidade.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
