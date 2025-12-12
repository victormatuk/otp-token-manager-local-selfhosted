#!/bin/bash

# Quick script to start the application

cd "$(dirname "$0")"

if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Run first: ./install.sh"
    exit 1
fi

echo "🚀 Starting OTP Manager..."
echo "Access: https://127.0.0.1:5000"
echo "Press Ctrl+C to stop"
echo ""

source venv/bin/activate
python app.py
