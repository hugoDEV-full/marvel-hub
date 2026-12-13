#!/usr/bin/env bash
# ============================================================
# MARVEL HUB — deploy em produção com um comando (Docker)
# Padrão adaptado de contexto/DEPLOY.md:
#   - idempotente: rodar de novo = atualização (git pull + rebuild)
#   - porta livre detectada automaticamente (a partir da pedida)
#   - .env gerado uma única vez, permissão 600, nunca commitado
#   - healthcheck no final; falha = saída com erro
#
# Uso no servidor:
#   sudo bash deploy/deploy.sh [porta-inicial]
#
# Sem argumento, começa em 8080; se estiver ocupada, sobe para
# a próxima porta livre. Em atualizações, a porta já gravada no
# .env da instância é preservada.
#
# Variáveis opcionais:
#   REPO_URL   (padrão: https://github.com/hugoDEV-full/marvel-hub.git)
#   GIT_BRANCH (padrão: main)
#   BASE_DIR   (padrão: /opt/marvel-hub)
# ============================================================
set -euo pipefail

APP="marvel-hub"
BASE_DIR="${BASE_DIR:-/opt/$APP}"
REQUESTED_PORT="${1:-8080}"
REPO_URL="${REPO_URL:-https://github.com/hugoDEV-full/marvel-hub.git}"
GIT_BRANCH="${GIT_BRANCH:-main}"

# --- Detecção de porta livre (ss → lsof → /dev/tcp) ---
port_in_use() {
  local p="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -ltn "sport = :$p" 2>/dev/null | grep -q ":$p"
  elif command -v lsof >/dev/null 2>&1; then
    lsof -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1
  else
    (exec 3<>"/dev/tcp/127.0.0.1/$p") 2>/dev/null && { exec 3>&- 3<&-; return 0; } || return 1
  fi
}

find_free_port() {
  local p="$1" max="$2"
  while port_in_use "$p"; do
    p=$((p + 1))
    if [ "$p" -gt "$max" ]; then
      echo "ERRO: nenhuma porta livre entre $1 e $max" >&2
      exit 1
    fi
  done
  echo "$p"
}

echo "==> Deploy do $APP em $BASE_DIR"

# --- 1. Código: clone na 1ª vez, pull --ff-only nas seguintes ---
if [ -d "$BASE_DIR/.git" ]; then
  echo "==> Instância existente: atualizando ($GIT_BRANCH)"
  git -C "$BASE_DIR" fetch origin
  git -C "$BASE_DIR" checkout "$GIT_BRANCH"
  git -C "$BASE_DIR" pull --ff-only
elif [ -n "${SOURCE_DIR:-}" ]; then
  echo "==> Nova instância a partir de fonte local: $SOURCE_DIR"
  mkdir -p "$BASE_DIR"
  cp -r "$SOURCE_DIR"/. "$BASE_DIR"/
  rm -f "$BASE_DIR/.env"
else
  echo "==> Nova instância: clonando $REPO_URL ($GIT_BRANCH)"
  git clone --branch "$GIT_BRANCH" "$REPO_URL" "$BASE_DIR"
fi

cd "$BASE_DIR"

# --- 2. .env: criar uma vez, preservar nas atualizações ---
if [ ! -f .env ]; then
  PORT="$(find_free_port "$REQUESTED_PORT" $((REQUESTED_PORT + 100)))"
  if [ "$PORT" != "$REQUESTED_PORT" ]; then
    echo "==> Porta $REQUESTED_PORT ocupada; usando a próxima livre: $PORT"
  fi
  echo "==> Gerando .env (HOST_PORT=$PORT)"
  cp .env.example .env
  sed -i "s/^HOST_PORT=.*/HOST_PORT=$PORT/" .env
  chmod 600 .env
else
  echo "==> .env existente preservado"
fi

# A porta real é sempre a do .env (atualizações preservam a escolhida)
PORT="$(grep '^HOST_PORT=' .env | cut -d= -f2)"

# --- 3. Build + subida (o build executa a suíte de testes) ---
echo "==> Build e restart dos containers"
docker compose -f docker-compose.prod.yml --env-file .env up -d --build --remove-orphans

# --- 4. Healthcheck (até ~60s) ---
echo "==> Aguardando healthcheck em http://127.0.0.1:$PORT/"
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
    echo ""
    echo "==============================================="
    echo "  MARVEL HUB no ar!"
    echo "  Local:  http://localhost:$PORT"
    echo "  Logs:   docker compose -f docker-compose.prod.yml logs -f"
    echo "==============================================="
    exit 0
  fi
  sleep 2
done

echo "ERRO: healthcheck falhou após 60s. Veja os logs:" >&2
docker compose -f docker-compose.prod.yml logs --tail=50 >&2
exit 1
