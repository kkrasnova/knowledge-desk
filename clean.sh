#!/bin/bash

echo "🧹 Cleaning KnowledgeDesk Desktop..."

# Clean build outputs
echo "Cleaning build outputs..."
rm -rf dist
rm -rf server/dist
rm -rf client/dist
rm -rf release

# Clean dependencies (optional - uncomment if needed)
# echo "Cleaning node_modules..."
# rm -rf node_modules
# rm -rf server/node_modules
# rm -rf client/node_modules

# Clean logs
echo "Cleaning logs..."
rm -rf *.log
rm -rf server/*.log
rm -rf client/*.log

echo "✅ Cleanup complete!"
