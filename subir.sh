#!/bin/bash
# La compra: sube (o actualiza) la app en GitHub Pages con un solo comando.
set -e
ORIGEN="$(cd "$(dirname "$0")" && pwd)"; DESTINO="$HOME/la-compra"; REPO="la-compra"
echo "==> La compra: publicar en GitHub Pages"
if ! command -v git >/dev/null 2>&1; then echo "Falta git. Ejecuta:  xcode-select --install   y repite este comando."; exit 1; fi
if ! command -v gh >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then echo "==> Instalando gh con Homebrew…"; brew install gh
  else echo "Falta la herramienta de GitHub (gh). Descárgala de https://cli.github.com, instálala y repite este comando."; exit 1; fi
fi
if ! gh auth status >/dev/null 2>&1; then echo "==> Inicia sesión en GitHub (una sola vez)."; gh auth login --web --git-protocol https; fi
USUARIO="$(gh api user --jq .login)"; echo "==> Usuario de GitHub: $USUARIO"
mkdir -p "$DESTINO"
rsync -a --delete --exclude ".git" --exclude ".DS_Store" --exclude "Icon?" "$ORIGEN/" "$DESTINO/"
cd "$DESTINO"; touch .nojekyll
if [ ! -d .git ]; then git init -b main >/dev/null; fi
git config user.name >/dev/null 2>&1 || git config user.name "$USUARIO"
git config user.email >/dev/null 2>&1 || git config user.email "$USUARIO@users.noreply.github.com"
git add -A
if git diff --cached --quiet; then echo "==> No hay cambios nuevos."; else git commit -q -m "La compra $(date '+%Y-%m-%d %H:%M')"; fi
if ! git remote get-url origin >/dev/null 2>&1; then
  if gh repo view "$USUARIO/$REPO" >/dev/null 2>&1; then git remote add origin "https://github.com/$USUARIO/$REPO.git"
  else echo "==> Creando el repositorio $USUARIO/$REPO…"; gh repo create "$REPO" --public --source=. --remote=origin >/dev/null; fi
fi
# si se publicó antes desde el otro Mac, se parte de lo que ya hay
if git fetch -q origin main 2>/dev/null && ! git merge-base --is-ancestor origin/main HEAD 2>/dev/null; then
  git reset -q --soft origin/main; git add -A; git diff --cached --quiet || git commit -q -m "La compra $(date '+%Y-%m-%d %H:%M')"
fi
echo "==> Subiendo…"; git push -u origin main
if ! gh api "repos/$USUARIO/$REPO/pages" >/dev/null 2>&1; then echo "==> Activando GitHub Pages…"; gh api -X POST "repos/$USUARIO/$REPO/pages" -f build_type=legacy -f "source[branch]=main" -f "source[path]=/" >/dev/null; fi
echo; echo "Listo. En uno o dos minutos, la app estará en:"; echo "   https://$USUARIO.github.io/$REPO/"
