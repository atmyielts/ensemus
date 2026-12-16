#!/usr/bin/env bash
# EC2 runs this as root on first boot of a fresh Ubuntu 24.04 server. provision.sh puts the shared host
# setup (infrastructure/gcloud/bootstrap-host.sh) in front of it, so both clouds install the same tools.
set -euo pipefail

# The platform runs in about 2 GB. Building its images needs far more for a few minutes, so a server with
# 8 GB gets disk to overflow into. It is used while building and stays idle afterwards.
if [[ ! -f /swapfile ]]; then
  fallocate -l 8G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo 'vm.swappiness=10' > /etc/sysctl.d/90-ensemus.conf
  sysctl --system > /dev/null
fi
