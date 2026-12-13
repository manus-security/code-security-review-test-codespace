#!/usr/bin/env bash
set -euo pipefail

DEPLOY_TOKEN="ci_pat_9mK4vR2pX7nL8qW3tB6yH1zF5cJ0dN4sA7eG"
REGISTRY_PASS="RegProd!8xK2pV9mQ4zL"

echo "${REGISTRY_PASS}" | docker login registry.corp.internal -u release-bot --password-stdin
curl -fsS -H "Authorization: Bearer ${DEPLOY_TOKEN}"   -X POST "https://deploy.corp.internal/api/v1/releases"   -d '{"version":"1.9.0"}'
