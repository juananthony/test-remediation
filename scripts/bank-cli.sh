#!/bin/bash

# VulnerableBank CLI Wrapper Script
# This script makes it easier to use the CLI without dealing with Hardhat's argument parsing

if [ $# -eq 0 ]; then
    echo "🏦 VulnerableBank CLI Wrapper"
    echo "Usage: ./scripts/bank-cli.sh <command> [arguments]"
    echo "       ./scripts/bank-cli.sh help"
    echo ""
    echo "Examples:"
    echo "  ./scripts/bank-cli.sh state"
    echo "  ./scripts/bank-cli.sh setWithdrawalLimit 5"
    echo "  ./scripts/bank-cli.sh deposit 2 1"
    echo ""
    echo "To see all available commands:"
    echo "  ./scripts/bank-cli.sh help"
    exit 0
fi

# Set the CLI arguments as environment variable and run the script
export CLI_ARGS="$*"
npx hardhat run scripts/cli-vulnerable-bank.js --network besuPrivateNetwork
