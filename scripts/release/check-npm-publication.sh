#!/usr/bin/env bash
# Writes published=true|false for the release in TAG_NAME. Any other registry answer stops the workflow.
# RELEASE_REVISION reads package.json from that commit; REQUIRE_UNPUBLISHED=true fails when it is published.
set -euo pipefail
if [ -n "${RELEASE_REVISION:-}" ]; then
  RELEASE_PACKAGE=$(git show "${RELEASE_REVISION}:package.json")
else
  RELEASE_PACKAGE=$(cat package.json)
fi
PACKAGE_NAME=$(printf '%s' "$RELEASE_PACKAGE" | node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).name')
VERSION=$(printf '%s' "$RELEASE_PACKAGE" | node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).version')
if [ "$TAG_NAME" != "v$VERSION" ] || [ -z "$PACKAGE_NAME" ] || [ "$PACKAGE_NAME" = undefined ]; then
  echo "::error::Release package identity does not match tag ${TAG_NAME}."
  exit 1
fi
RESPONSE=$(mktemp)
trap 'rm -f "$RESPONSE"' EXIT
if npm view "${PACKAGE_NAME}@${VERSION}" version --json --prefer-online --registry=https://registry.npmjs.org > "$RESPONSE" 2>/dev/null; then
  node -e 'const fs = require("node:fs"); const value = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); process.exit(value === process.argv[1] ? 0 : 1)' "$VERSION" "$RESPONSE"
  echo "published=true" >> "$GITHUB_OUTPUT"
  if [ "${REQUIRE_UNPUBLISHED:-false}" = true ]; then
    echo "::error::${PACKAGE_NAME}@${VERSION} is already published. Release metadata was preserved."
    exit 1
  fi
elif node -e 'const fs = require("node:fs"); const value = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); process.exit(value.error?.code === "E404" ? 0 : 1)' "$RESPONSE"; then
  echo "published=false" >> "$GITHUB_OUTPUT"
else
  echo "::error::Could not establish npm publication status."
  exit 1
fi
