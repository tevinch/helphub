#!/bin/sh
set -eu

if [ "$#" -ne 1 ] || [ -e "$1" ] || [ -L "$1" ]; then
  echo 'Usage: sh build-site.sh NEW_OUTPUT_DIRECTORY' >&2
  exit 2
fi
out=$1
repo=$(git rev-parse --show-toplevel)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/source"

# Build the committed package, excluding old output and site-only exclusions.
git -C "$repo" archive --format=tar --output="$work/source.tar" HEAD -- . \
  ':(top,exclude)docs' \
  ':(top,exclude)STYLE.md' \
  ':(top,glob,exclude).github/internal-*.md'
tar -xf "$work/source.tar" -C "$work/source"

Rscript --vanilla -e 'p <- commandArgs(TRUE)[1]; pkgdown::build_site(p, preview = FALSE, override = list(destination = "docs"))' "$work/source"
mkdir "$out"
cp -R "$work/source/docs/." "$out/"
