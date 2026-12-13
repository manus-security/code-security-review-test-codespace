#!/usr/bin/env bash
set -euo pipefail

response="$(curl --silent --show-error --fail --max-time 3 http://127.0.0.1:8000/healthz)"
test "${response}" = "ok"
