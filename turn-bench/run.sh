#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p build
c++ -std=c++17 -Wall -Wextra -Werror -pedantic test_clock.cpp -o build/test_clock
./build/test_clock
arduino-cli compile --fqbn arduino:avr:uno --output-dir build TurnBench
node test.cjs --csv
