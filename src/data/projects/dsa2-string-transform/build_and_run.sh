#!/usr/bin/env bash
set -euo pipefail

# Case Study #148 — Neel Prabir Singh (Roll No: 150096725058, Jeff Bezos Cohort)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

mkdir -p build ../benchmarks

echo "==> Compiling C++17 binaries (-O2 -Wall -Wextra)..."
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp test_suite.cpp -o build/test_suite
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp benchmark.cpp -o build/benchmark
g++ -O2 -std=c++17 -Wall -Wextra edit_distance.cpp cli_demo.cpp -o build/cli_demo

echo ""
echo "==> Running automated test suite..."
./build/test_suite

echo ""
echo "==> Running sample CLI comparison (cat -> cut, ins=1 del=1 sub=5)..."
./build/cli_demo cat cut 1 1 5

echo ""
echo "==> Running controlled benchmarks -> ../benchmarks/raw_results.csv..."
./build/benchmark ../benchmarks/raw_results.csv
