#!/bin/sh
set -eu
cd "$(dirname "$0")"
: "${JUNIT_JAR:?Set JUNIT_JAR to an absolute path to the standalone JUnit console JAR}"
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
javac --release 17 -Xlint:all -cp "$JUNIT_JAR" -d "$build" TwoCheckerTurn.java TwoCheckerTurnTest.java
java -Dturns="${TURNS_CSV:-../turns.csv}" -jar "$JUNIT_JAR" execute --disable-ansi-colors --class-path "$build" --select-class TwoCheckerTurnTest --details=summary
