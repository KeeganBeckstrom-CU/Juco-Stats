#!/bin/sh
# Rebuilds app.js from the source files in src/ (in name order). Run after editing anything in src/.
cd "$(dirname "$0")" && cat src/*.js > app.js && node --check app.js && echo "app.js rebuilt"
