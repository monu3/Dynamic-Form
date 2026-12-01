#!/bin/sh
set -eu

# Runtime API URL for the static frontend. Changing API_URL only needs a
# container restart, not a rebuild.
API_URL="${API_URL:-}"
ESCAPED=$(printf '%s' "$API_URL" | sed 's/\\/\\\\/g; s/"/\\"/g')

cat > /usr/share/nginx/html/config.js <<EOF
window.__FOMO_API_URL__ = "${ESCAPED}";
EOF
