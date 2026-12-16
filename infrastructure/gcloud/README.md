# Run Ensemus on Google Compute Engine

This is a fresh, single-workspace pilot on one Ubuntu VM. It runs the existing Compose release, including PostgreSQL, Temporal, Valkey, object storage and the Ensemus workers. Caddy serves public HTTPS. Only HTTP and HTTPS are public. Administrator SSH requires Google Cloud IAM through Identity-Aware Proxy (IAP).

The VM, persistent disk and reserved IPv4 address incur Google Cloud charges. Start with the supplied 4 vCPU, 16 GB RAM and 100 GB balanced disk for on-host image builds. This is a starting size, pending a load measurement. The disk holds both Docker volumes and install files, survives a reboot and is retained if you delete the VM. A host or disk outage can interrupt the entire stack. Keep recovery copies outside the VM before relying on it.

## Create the VM

Open [Google Cloud Shell](https://shell.cloud.google.com/) in a project with billing enabled. Use an identity authorized to enable APIs and create Compute Engine resources. Clone Ensemus and check out the revision containing this guide. From the repository root, set your project ID, choose a zone and run the plan:

```bash
PROJECT_ID=your-project-id
ZONE=europe-west3-a
VM=ensemus

bash infrastructure/gcloud/provision.sh "$PROJECT_ID" "$ZONE" "$VM"
```

Read the printed commands, then run the same command with `--apply` to create the resources. It creates a dedicated VPC and subnet, a static IPv4 address, the firewall rules and a Shielded VM. If a command fails after earlier ones succeed, the script stops and prints the failed command. Check the resources already created, correct the failure, then continue from that command in the printed plan. The plan makes no cloud calls.

The script prints the static IPv4 address when provisioning finishes. For a custom domain, point a DNS A record at it and wait for the record to resolve. A pilot can also use the static IPv4 address itself with the release's public TLS configuration. The URL chosen here becomes the application's origin.

Give the VM operator the [IAP-secured Tunnel User role](https://docs.cloud.google.com/iap/docs/using-tcp-forwarding) and [OS Login Administrator access](https://docs.cloud.google.com/compute/docs/oslogin/set-up-oslogin), plus the permissions those guides require to reach the VM. The VM has no attached service account.

```bash
gcloud --project "$PROJECT_ID" compute ssh "$VM" --zone="$ZONE" --tunnel-through-iap
```

On the VM, check `sudo docker compose version`. If Docker is still installing or installation failed, check `sudo journalctl -u google-startup-scripts.service -e`. To retry a failed installation, run `sudo google_metadata_script_runner startup` and recheck the journal.

## Install the chosen release

On the VM, clone `https://github.com/atmyielts/ensemus.git` and check out the full commit SHA selected for the pilot. Use a fixed checkout directory, since Compose mounts secrets and configuration from there. From the repository root, replace `YOUR_DOMAIN_OR_STATIC_IPV4` with the hostname or address, without `https://`, a port or a trailing slash.

```bash
PUBLIC_HOST=YOUR_DOMAIN_OR_STATIC_IPV4

# Create these settings once. Later changes use the existing file and organization ID.
(
  set -e -o noclobber
  umask 077
  mkdir -p .local
  cat > .local/ensemus.env <<EOF
ENSEMUS_MODE=byom
ENSEMUS_RELEASE=$(git rev-parse HEAD)
ENSEMUS_HOSTNAME=$PUBLIC_HOST
ENSEMUS_PUBLIC_URL=https://$PUBLIC_HOST
ENSEMUS_BIND_ADDRESS=0.0.0.0
ENSEMUS_ALLOW_SIGNUP=false
ENSEMUS_TENANCY_TIER=dedicated
ENSEMUS_DEDICATED_ORGANIZATION_ID=$(cat /proc/sys/kernel/random/uuid)
ENSEMUS_CROSS_ORG_ENABLED=false
EOF
)
```

Use these helpers from the checkout root in each operator shell. The tool container uses the release's pinned Node image and runs the two local scripts without network access. The first run pulls the image from the registry.

```bash
compose() {
  sudo docker compose --project-name ensemus --env-file .local/ensemus.env \
    -f infrastructure/compose/compose.yaml -f infrastructure/compose/compose.public.yaml "$@"
}

node_tool() {
  local image
  image=$(awk '$1 == "FROM" { print $2; exit }' infrastructure/containers/Dockerfile.web)
  sudo docker run --rm -i --network none --user "$(id -u):$(id -g)" \
    --mount "type=bind,source=$PWD,target=$PWD" --workdir "$PWD" "$image" node "$@"
}

(
  set -euo pipefail
  node_tool infrastructure/scripts/generate-install-secrets.mjs
  compose config --quiet
  compose config --format json | node_tool infrastructure/scripts/check-compose-secrets.mjs
  compose up -d --build --wait --wait-timeout 300
  compose ps -a
)
```

When you upgrade, run the secret check above before `compose up`. If it names a missing key, run the command it prints through `node_tool`. Otherwise generate secrets only on a fresh installation. If a later step fails, preserve the settings and secrets and resume at the failed step. Keep both across upgrades and protect them in backups. The secret checker uses the same absolute paths as Compose.

## Verify and hand over

From outside the VM, verify the final address using a browser or a TLS-verifying client:

```bash
curl --fail --show-error "https://$PUBLIC_HOST/api/health/ready"
curl --fail --show-error --output /dev/null "https://$PUBLIC_HOST/sign-in"
```

Confirm that the persistent services are up and the one-shot jobs exited successfully in `compose ps -a`. Issue the [first-owner setup code](../../docs/guides/operator/first-owner.md) using the same `compose` helper. Then sign in, create the workspace and confirm a coworker can open an invite link. With mail services off, the owner can pass individual invite links privately. The URL to share for normal use is `https://$PUBLIC_HOST/sign-in`.

Use [backup and restore](../../docs/05-operations/sovereign/backup-and-restore.md) and [PostgreSQL recovery](../../docs/05-operations/11-postgres-backup-and-pitr.md) to take and test off-host database and object backups. Store an encrypted off-host copy of the install settings and secrets separately. See the [release-candidate record](../../docs/06-delivery/release-candidate-2026-11-21.md) for application acceptance and security work. For a disposable pilot, use generated sample data.
