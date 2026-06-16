#!/usr/bin/env bash
# Creates the Cognito resources this demo needs inside a running Floci instance,
# then writes the resulting client id into .env.
#
# Prerequisites:
#   - Floci running on :4566   (docker run -d -p 4566:4566 floci/floci:latest-compat)
#   - AWS CLI v2 available either on the host, or inside the Floci container.
set -euo pipefail

ENDPOINT="${FLOCI_ENDPOINT:-http://localhost:4566}"
POOL_NAME="${POOL_NAME:-react-demo}"
DEMO_USER="${DEMO_USER:-demo@example.com}"
DEMO_PASSWORD="${DEMO_PASSWORD:-Passw0rd!23}"
REGION="${AWS_REGION:-us-east-1}"

export AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-test}"
export AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-test}"
export AWS_DEFAULT_REGION="$REGION"

# Use the host aws CLI if present, otherwise fall back to the Floci container.
if command -v aws >/dev/null 2>&1; then
  aws_cli() { aws --endpoint-url "$ENDPOINT" "$@"; }
elif docker ps --format '{{.Names}}' | grep -q '^floci-test$'; then
  aws_cli() {
    docker exec -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION \
      floci-test aws --endpoint-url http://localhost:4566 "$@"
  }
else
  echo "error: no 'aws' CLI on host and no 'floci-test' container found." >&2
  exit 1
fi

echo "Creating user pool '$POOL_NAME'..."
POOL_ID=$(aws_cli cognito-idp create-user-pool --pool-name "$POOL_NAME" \
  --query UserPool.Id --output text)

echo "Creating app client..."
CLIENT_ID=$(aws_cli cognito-idp create-user-pool-client --user-pool-id "$POOL_ID" \
  --client-name web \
  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH \
  --query UserPoolClient.ClientId --output text)

echo "Creating demo user '$DEMO_USER'..."
aws_cli cognito-idp admin-create-user --user-pool-id "$POOL_ID" \
  --username "$DEMO_USER" --message-action SUPPRESS >/dev/null
aws_cli cognito-idp admin-set-user-password --user-pool-id "$POOL_ID" \
  --username "$DEMO_USER" --password "$DEMO_PASSWORD" --permanent >/dev/null

cat > .env <<EOF
VITE_COGNITO_CLIENT_ID=$CLIENT_ID
VITE_AWS_REGION=$REGION
EOF

echo
echo "Done. Wrote .env:"
echo "  POOL_ID   = $POOL_ID"
echo "  CLIENT_ID = $CLIENT_ID"
echo "  user      = $DEMO_USER / $DEMO_PASSWORD"
