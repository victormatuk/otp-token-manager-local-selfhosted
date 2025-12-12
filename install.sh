#!/bin/bash

# OTP Manager installation and initialization script

echo "🔐 OTP Token Manager - Installation Script"
echo "==========================================="
echo ""

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found!"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

echo "✓ Python 3 found: $(python3 --version)"
echo ""

# Check system dependencies
echo "Checking system dependencies..."

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    if command -v apt-get &> /dev/null; then
        echo "System: Debian/Ubuntu"
        echo "Run: sudo apt-get install python3-dev libsqlcipher-dev"
    elif command -v dnf &> /dev/null; then
        echo "System: Fedora/RHEL"
        echo "Run: sudo dnf install python3-devel sqlcipher-devel"
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "System: macOS"
    echo "Run: brew install sqlcipher"
fi

echo ""
read -p "Press ENTER to continue (make sure you have installed the dependencies)..."
echo ""

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    echo "✓ Virtual environment created"
else
    echo "✓ Virtual environment already exists"
fi

echo ""

# Activate virtual environment
echo "🔄 Activating virtual environment..."
source venv/bin/activate

echo ""

# Install dependencies
echo "📥 Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed successfully"
else
    echo "❌ Error installing dependencies"
    echo "Check if system dependencies are installed"
    exit 1
fi

echo ""
echo "==========================================="
echo "✅ Installation completed!"
echo "==========================================="
echo ""
echo "To start the application:"
echo "  1. Activate the virtual environment: source venv/bin/activate"
echo "  2. Run: python app.py"
echo "  3. Access: http://127.0.0.1:5000"
echo ""
echo "Do you want to start the application now? (y/n)"
read -r response

if [[ "$response" =~ ^[Yy]$ ]]; then
    echo ""
    echo "🚀 Starting application..."
    echo "Access: http://127.0.0.1:5000"
    echo "Press Ctrl+C to stop"
    echo ""
    python app.py
fi
