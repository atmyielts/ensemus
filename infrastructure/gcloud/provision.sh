#!/usr/bin/env bash
# Run from Google Cloud Shell or another Bash session with the Google Cloud CLI.
set -euo pipefail

if [[ $# -lt 2 || $# -gt 4 || ("$#" -eq 4 && "$4" != "--apply") ]]; then
  echo "Usage: bash $0 PROJECT_ID ZONE [NAME] [--apply]" >&2
  exit 2
fi

project=$1
zone=$2
name=${3:-ensemus}
action=${4:-}
if [[ ! $project =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ||
      ! $zone =~ ^[a-z]+(-[a-z]+)*[0-9]+-[a-z]$ ||
      ! $name =~ ^[a-z]([a-z0-9-]{0,33}[a-z0-9])?$ ]]; then
  echo "Provide a project ID, a Compute Engine zone and a VM name of up to 35 characters." >&2
  exit 2
fi

region=${zone%-*}
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
network="$name-vpc"
subnet="$name-subnet"
address="$name-ip"

run() {
  local command=(gcloud --project "$project" --quiet "$@")
  printf '%q ' "${command[@]}"
  printf '\n'
  if [[ $action == --apply ]]; then
    "${command[@]}"
  fi
}

if [[ $action != --apply ]]; then
  echo "Plan only. Run with a VM name followed by --apply to create billable resources."
fi

run services enable compute.googleapis.com iap.googleapis.com oslogin.googleapis.com
run compute networks create "$network" --subnet-mode=custom
run compute networks subnets create "$subnet" --network="$network" \
  --region="$region" --range=10.84.0.0/24
run compute addresses create "$address" --region="$region"

run compute firewall-rules create "$name-web" --network="$network" --direction=INGRESS \
  --allow=tcp:80,tcp:443 --source-ranges=0.0.0.0/0 --target-tags="$name"
run compute firewall-rules create "$name-iap-ssh" --network="$network" --direction=INGRESS \
  --allow=tcp:22 --source-ranges=35.235.240.0/20 --target-tags="$name"

run compute instances create "$name" --zone="$zone" --subnet="$subnet" --address="$address" \
  --machine-type=e2-standard-4 --image-family=ubuntu-2404-lts-amd64 --image-project=ubuntu-os-cloud \
  --boot-disk-size=100GB --boot-disk-type=pd-balanced --no-boot-disk-auto-delete --deletion-protection \
  --no-service-account --no-scopes --shielded-secure-boot \
  --metadata=enable-oslogin=TRUE,block-project-ssh-keys=TRUE,serial-port-enable=FALSE \
  --metadata-from-file="startup-script=$script_dir/bootstrap-host.sh" --tags="$name"

if [[ $action == --apply ]]; then
  gcloud --project "$project" compute addresses describe "$address" \
    --region="$region" --format='value(address)'
fi

printf '\nConnect after the VM finishes booting:\n'
printf '%q ' gcloud --project "$project" compute ssh "$name" --zone="$zone" --tunnel-through-iap
printf '\n'
