#!/bin/bash
echo "Deploying AI Witness Backend..."

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Deploy smart contract (if needed)
# npx hardhat run scripts/deploy-contract.js --network mainnet

# Build application
npm run build

# Start production server
npm start

echo "Deployment complete!"