#!/usr/bin/env bash
set -o errexit

echo "==> Building NetworkIQ Frontend..."
cd frontend
npm install --no-audit --no-fund
npm run build

echo "==> Installing NetworkIQ Backend Dependencies..."
cd ../backend
pip install --upgrade pip
pip install -r requirements.txt

echo "==> Build complete!"
