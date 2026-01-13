#!/bin/bash
# Navigate to root directory using absolute path
cd /Users/w519852/Desktop/gf-ifcs-web

# Switch to Node.js v20
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 20 > /dev/null 2>&1

# Run the command
case "$1" in
  dev|start)
    npx nx serve angular-ui
    ;;
  build)
    npx nx build angular-ui
    ;;
  test)
    npx nx test angular-ui
    ;;
  lint)
    npx nx lint angular-ui
    ;;
  *)
    echo "Usage: ./run.sh [dev|build|test|lint]"
    exit 1
    ;;
esac


