#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

"$repo_root/scripts/check-context-size.sh"

if ! command -v node >/dev/null 2>&1; then
    echo "Błąd: Node.js nie jest dostępny." >&2
    exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
    echo "Błąd: npm nie jest dostępny." >&2
    exit 1
fi

if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit((major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22 ? 0 : 1)'; then
    echo "Błąd: Vite wymaga Node.js 20.19+ albo 22.12+. Wykryto: $(node --version)" >&2
    exit 1
fi

if [ ! -d node_modules ]; then
    echo "Błąd: brak zależności. Uruchom npm install." >&2
    exit 1
fi

echo "+ git diff --check"
git diff --check

echo "+ npm run typecheck"
npm run typecheck

echo "+ npm test"
npm test

echo "+ npm run build"
npm run build

echo "Walidacja Vitest + TypeScript + Phaser 3 + Vite zakończona powodzeniem ($(node --version))."
