#!/usr/bin/env bash
# ==============================================================================
#  Betrayal Legacy – Indító Script
#  Használat: ./start.sh [--prod] [--port <PORT>] [--skip-install] [--help]
# ==============================================================================

set -euo pipefail

# ── Színkódok ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

# ── Alapértelmezett értékek ───────────────────────────────────────────────────
MODE="dev"
PORT="3000"
SKIP_INSTALL=false

# ── Banner ────────────────────────────────────────────────────────────────────
print_banner() {
  echo -e "${CYAN}"
  echo '  ██████╗ ███████╗████████╗██████╗  █████╗ ██╗   ██╗ █████╗ ██╗'
  echo '  ██╔══██╗██╔════╝╚══██╔══╝██╔══██╗██╔══██╗╚██╗ ██╔╝██╔══██╗██║'
  echo '  ██████╔╝█████╗     ██║   ██████╔╝███████║ ╚████╔╝ ███████║██║'
  echo '  ██╔══██╗██╔══╝     ██║   ██╔══██╗██╔══██║  ╚██╔╝  ██╔══██║██║'
  echo '  ██████╔╝███████╗   ██║   ██║  ██║██║  ██║   ██║   ██║  ██║███████╗'
  echo '  ╚═════╝ ╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝'
  echo -e "                      L E G A C Y  –  Kampány Motor${RESET}"
  echo ""
}

# ── Segítség ──────────────────────────────────────────────────────────────────
print_help() {
  echo -e "${BOLD}Használat:${RESET} $0 [opciók]"
  echo ""
  echo -e "${BOLD}Opciók:${RESET}"
  echo "  --prod            Éles build + preview mód (vite preview)"
  echo "  --port <PORT>     Szerver portja (alapértelmezett: 3000)"
  echo "  --skip-install    npm install kihagyása"
  echo "  --help            Ez a súgó"
  echo ""
  echo -e "${BOLD}Példák:${RESET}"
  echo "  $0                   # fejlesztői szerver a 3000-es porton"
  echo "  $0 --port 8080        # fejlesztői szerver a 8080-as porton"
  echo "  $0 --prod             # éles build és preview"
  exit 0
}

# ── Argumentum feldolgozás ────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case "$1" in
    --prod)          MODE="prod"; shift ;;
    --port)          PORT="$2"; shift 2 ;;
    --skip-install)  SKIP_INSTALL=true; shift ;;
    --help|-h)       print_help ;;
    *)               echo -e "${RED}Ismeretlen opció: $1${RESET}"; print_help ;;
  esac
done

# ── Lépés jelző ───────────────────────────────────────────────────────────────
step() {
  echo -e "\n${CYAN}${BOLD}▶ $1${RESET}"
}

ok() {
  echo -e "  ${GREEN}✔ $1${RESET}"
}

warn() {
  echo -e "  ${YELLOW}⚠  $1${RESET}"
}

fail() {
  echo -e "\n${RED}${BOLD}✖ HIBA: $1${RESET}" >&2
  exit 1
}

# ══════════════════════════════════════════════════════════════════════════════
print_banner

# ── 1. Node.js & npm ellenőrzés ───────────────────────────────────────────────
step "Futtatókörnyezet ellenőrzése"

if ! command -v node &>/dev/null; then
  fail "Node.js nincs telepítve. Telepítsd: https://nodejs.org"
fi

NODE_VER=$(node --version)
NPM_VER=$(npm --version)
ok "Node.js: ${NODE_VER}"
ok "npm:     v${NPM_VER}"

# Minimum Node.js 18 szükséges a Vite 8-hoz
NODE_MAJOR=$(echo "${NODE_VER}" | sed 's/v//' | cut -d. -f1)
if [[ "${NODE_MAJOR}" -lt 18 ]]; then
  fail "Node.js 18+ szükséges (jelenlegi: ${NODE_VER})"
fi

# ── 2. .env fájl kezelés ──────────────────────────────────────────────────────
step ".env konfiguráció"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${SCRIPT_DIR}/.env"
ENV_EXAMPLE="${SCRIPT_DIR}/.env.example"

if [[ ! -f "${ENV_FILE}" ]]; then
  if [[ -f "${ENV_EXAMPLE}" ]]; then
    cp "${ENV_EXAMPLE}" "${ENV_FILE}"
    warn ".env fájl nem létezett – .env.example alapján létrehozva"
    warn "Szerkeszd a következő fájlt és add meg az API kulcsot:"
    warn "  ${ENV_FILE}"
    echo ""
    echo -e "  ${YELLOW}Szükséges változók:${RESET}"
    grep -v '^#' "${ENV_FILE}" | grep '=' | while IFS= read -r line; do
      echo -e "    ${YELLOW}• ${line}${RESET}"
    done
    echo ""
  else
    warn ".env és .env.example sem található – env változók nélkül folytatva"
  fi
else
  ok ".env fájl megtalálva"

  # GEMINI_API_KEY ellenőrzés
  if grep -q 'GEMINI_API_KEY="MY_GEMINI_API_KEY"' "${ENV_FILE}" 2>/dev/null; then
    warn "GEMINI_API_KEY még nincs beállítva – az AI funkciók nem működnek"
    warn "Szerkeszd: ${ENV_FILE}"
  elif grep -q 'GEMINI_API_KEY=' "${ENV_FILE}" 2>/dev/null; then
    ok "GEMINI_API_KEY konfigurálva"
  fi
fi

# ── 3. Függőségek telepítése ──────────────────────────────────────────────────
step "Függőségek"

if [[ "${SKIP_INSTALL}" == "true" ]]; then
  warn "npm install kihagyva (--skip-install)"
elif [[ ! -d "${SCRIPT_DIR}/node_modules" ]]; then
  echo "  node_modules nem található – telepítés..."
  npm install --prefix "${SCRIPT_DIR}"
  ok "Függőségek telepítve"
else
  # Ellenőrizzük, hogy a package.json újabb-e mint node_modules
  if [[ "${SCRIPT_DIR}/package.json" -nt "${SCRIPT_DIR}/node_modules" ]]; then
    echo "  package.json megváltozott – frissítés..."
    npm install --prefix "${SCRIPT_DIR}"
    ok "Függőségek frissítve"
  else
    ok "Függőségek naprakészek"
  fi
fi

# ── 4. TypeScript típusellenőrzés ─────────────────────────────────────────────
step "Típusellenőrzés"

if cd "${SCRIPT_DIR}" && npm run lint --if-present 2>&1 | grep -q 'error TS'; then
  warn "TypeScript hibák találhatók – az app mégis elindítható fejlesztési módban"
else
  ok "TypeScript: OK"
fi

# ── 5. Indítás ────────────────────────────────────────────────────────────────
step "Alkalmazás indítása"

cd "${SCRIPT_DIR}"

if [[ "${MODE}" == "prod" ]]; then
  echo "  Éles build készítése..."
  npm run build
  ok "Build kész: dist/"
  echo ""
  echo -e "  ${GREEN}${BOLD}Preview szerver indítása...${RESET}"
  echo -e "  ${CYAN}URL: http://localhost:${PORT}${RESET}"
  echo -e "  ${YELLOW}Leállítás: Ctrl+C${RESET}"
  echo ""
  exec npx vite preview --port "${PORT}" --host 0.0.0.0
else
  echo ""
  echo -e "  ${GREEN}${BOLD}Fejlesztői szerver indítása...${RESET}"
  echo -e "  ${CYAN}Helyi elérés:  http://localhost:${PORT}${RESET}"
  echo -e "  ${CYAN}Hálózati URL:  http://$(hostname -I | awk '{print $1}'):${PORT}${RESET}"
  echo -e "  ${YELLOW}Leállítás: Ctrl+C${RESET}"
  echo ""
  exec npx vite --port "${PORT}" --host 0.0.0.0
fi
