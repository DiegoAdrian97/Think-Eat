#!/usr/bin/env bash
# Stop: corre los checks del repo si cambió código en la sesión.
set -u
RELEVANTE='^(frontend|backend)/'
preparar() {
  if [ ! -f frontend/node_modules/.package-lock.json ]; then
    npm ci --prefix frontend --no-audit --no-fund || return 1
  fi
}
# node --check sobre cada backend/**/*.js cambiado que exista
sintaxis_backend() {
  local f rc=0
  while IFS= read -r f; do
    [ -f "$f" ] || continue
    echo "node --check $f"
    node --check "$f" || rc=1
  done < <(printf '%s\n' "$CAMBIADOS" | grep -E '^backend/.*\.js$')
  return $rc
}
declare -A COMANDOS=(
  ["preparar dependencias"]="preparar"
  ["lint frontend (oxlint)"]="(cd frontend && node node_modules/oxlint/bin/oxlint)"
  ["build frontend (vite)"]="(cd frontend && node node_modules/vite/bin/vite.js build)"
  ["node --check backend"]="sintaxis_backend"
)
NOMBRES=("preparar dependencias" "lint frontend (oxlint)" "build frontend (vite)" "node --check backend")

ENTRADA=$(cat)
campo() {
  printf '%s' "$ENTRADA" | node -e '
let s = "";
process.stdin.on("data", d => s += d).on("end", () => {
  try {
    const v = JSON.parse(s)[process.argv[1]];
    process.stdout.write(v === undefined || v === null ? "" : String(v));
  } catch (e) {}
});' "$1"
}

SID=$(campo session_id | tr -cd 'A-Za-z0-9_-')
[ -z "$SID" ] && SID="sin-sesion"
ACTIVO=$(campo stop_hook_active)

PROY="${CLAUDE_PROJECT_DIR:-$PWD}"
HPROY=$(printf '%s' "$PROY" | sha1sum | cut -c1-10)
DIR="${TMPDIR:-/tmp}/claude-verificar/$HPROY-$SID"
mkdir -p "$DIR" 2>/dev/null || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0

huella() {
  {
    git rev-parse HEAD
    git diff HEAD
    git -c core.quotePath=false status --porcelain
    git -c core.quotePath=false ls-files -o --exclude-standard -z | xargs -0 -r sha1sum
  } 2>/dev/null | sha1sum | cut -d' ' -f1
}

HUELLA=$(huella)
if [ -f "$DIR/verificado" ] && [ "$HUELLA" = "$(cat "$DIR/verificado")" ]; then
  exit 0
fi

if [ ! -f "$DIR/base" ]; then
  git rev-parse HEAD > "$DIR/base" 2>/dev/null
fi
BASE=$(cat "$DIR/base")

CAMBIADOS=$({ git -c core.quotePath=false diff --name-only "$BASE" 2>/dev/null; git -c core.quotePath=false ls-files -o --exclude-standard 2>/dev/null; } | sort -u | grep -E "$RELEVANTE")
if [ -z "$CAMBIADOS" ]; then
  echo "$HUELLA" > "$DIR/verificado"
  exit 0
fi

CONT=0
[ -f "$DIR/bloqueos" ] && CONT=$(cat "$DIR/bloqueos" 2>/dev/null)
case "$CONT" in ''|*[!0-9]*) CONT=0 ;; esac
if [ "$ACTIVO" = "true" ] && [ "$CONT" -ge 3 ]; then
  echo 0 > "$DIR/bloqueos"
  exit 0
fi

SALIDA=$(mktemp "${TMPDIR:-/tmp}/verificar.XXXXXX")
trap 'rm -f "$SALIDA"' EXIT

for nombre in "${NOMBRES[@]}"; do
  echo "== $nombre"
  eval "${COMANDOS[$nombre]}" > "$SALIDA" 2>&1
  rc=$?
  if [ "$rc" -ne 0 ]; then
    echo $((CONT + 1)) > "$DIR/bloqueos"
    {
      echo "Verificación fallida ($nombre). Arreglá la causa raíz antes de terminar:"
      tail -n 40 "$SALIDA"
    } >&2
    exit 2
  fi
done

echo "$HUELLA" > "$DIR/verificado"
echo 0 > "$DIR/bloqueos"
exit 0
