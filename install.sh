#!/bin/bash

# Claude API Manager Install Script

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CAM_SCRIPT_PATH="$SCRIPT_DIR/src/cam.js"

echo "🤖 Claude API Manager Installer"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | sed 's/v//')
REQUIRED_VERSION="16.0.0"

if ! node -e "process.exit(process.version.slice(1).split('.')[0] >= 16 ? 0 : 1)"; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please upgrade to 16+"
    exit 1
fi

echo "✅ Node.js version $NODE_VERSION detected"

# Check if the cam script exists
if [ ! -f "$CAM_SCRIPT_PATH" ]; then
    echo "❌ cam script not found at: $CAM_SCRIPT_PATH"
    exit 1
fi

# Make the script executable
chmod +x "$CAM_SCRIPT_PATH"

# Create symlink for global access
echo "🔧 Setting up global access..."

if [ -w /usr/local/bin ]; then
    sudo ln -sf "$CAM_SCRIPT_PATH" /usr/local/bin/cam
    echo "✅ Global symlink created: cam"
else
    echo "⚠️  Cannot create global symlink (no write permission to /usr/local/bin)"
    echo "   You can still run the script directly: $CAM_SCRIPT_PATH"
fi

# Create initial configuration directory
echo "🔧 Setting up configuration directory..."
mkdir -p ~/.claude/backups

# Prompt for API keys
echo ""
echo "🔑 Please enter your API keys:"
"$CAM_SCRIPT_PATH" configure

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Usage:"
echo "  Interactive mode: cam"
echo "  Quick commands:  cam status"
echo "                   cam switch kimi"
echo "                   cam test"
echo ""
echo "For help, run: cam --help"
