#!/usr/bin/env bash
# Compute Engine runs this as root. It installs the host tools for a fresh Ubuntu 24.04 VM.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

if ! dpkg-query -W -f='${db:Status-Abbrev}\n' \
  docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin \
  git curl ca-certificates 2>/dev/null | awk '$1 == "ii" { n++ } END { exit n != 8 }'; then
  apt=(apt-get -o DPkg::Lock::Timeout=120 -o Acquire::Retries=3)
  "${apt[@]}" update
  "${apt[@]}" install -y ca-certificates curl git

  install -d -m 0755 /etc/apt/keyrings
  curl -fsSL --retry 3 https://download.docker.com/linux/ubuntu/gpg \
    -o /etc/apt/keyrings/docker.asc
  chmod 0644 /etc/apt/keyrings/docker.asc

  cat > /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

  "${apt[@]}" update
  "${apt[@]}" install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

systemctl enable --now docker
docker compose version
