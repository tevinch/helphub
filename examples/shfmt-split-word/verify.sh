#!/usr/bin/env bash
# Run as a standalone script. Every append goes to an isolated temporary HOME.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
export HOME="$PWD/home with spaces"
mkdir "$HOME"
unset BASH_ENV ENV

cat >single.sh <<'SINGLE'
echo 'export SSL_CERT_DIR=$HOME/.aspnet/dev-certs/trust:'\
'/etc/pki/tls/certs' >>~/.bashrc
SINGLE

cat >pieces.sh <<'PIECES'
printf '%s%s\n' \
  'export SSL_CERT_DIR=$HOME/.aspnet/dev-certs/trust:' \
  '/etc/pki/tls/certs' >>~/.bashrc
PIECES

printf 'existing line\n' >"$HOME/.bashrc"
bash --noprofile --norc single.sh
cp "$HOME/.bashrc" expected
printf '%s\n' 'existing line' 'export SSL_CERT_DIR=$HOME/.aspnet/dev-certs/trust:/etc/pki/tls/certs' >literal
cmp literal expected

for style in default spaces; do
  flags=(-ln bash)
  if [[ "$style" = spaces ]]; then flags+=(-i 2); fi
  shfmt "${flags[@]}" single.sh >one.sh
  shfmt "${flags[@]}" pieces.sh >formatted.sh
  shfmt "${flags[@]}" formatted.sh >again.sh
  cmp formatted.sh again.sh
  [[ $(wc -l <one.sh) -eq 1 ]]
  [[ $(wc -l <formatted.sh) -eq 3 ]]
  printf 'existing line\n' >"$HOME/.bashrc"
  bash --noprofile --norc formatted.sh
  cmp expected "$HOME/.bashrc"
  printf '%s: three source lines, one identical appended line\n' "$style"
done
