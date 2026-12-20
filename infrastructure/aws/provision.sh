#!/usr/bin/env bash
# Run from AWS CloudShell, or any Bash session with the AWS CLI signed in.
# Prints its plan and changes nothing until it is run again with --apply.
set -euo pipefail
# Git Bash on Windows rewrites arguments that look like paths, and several AWS names do.
export MSYS_NO_PATHCONV=1

if [[ $# -lt 1 || $# -gt 4 || ("$#" -ge 3 && "$3" != "--apply") || "$#" -eq 3 ]]; then
  echo "Usage: bash $0 REGION [NAME] [--apply ACCOUNT_ID]" >&2
  exit 2
fi
region=$1
name=${2:-ensemus}
action=${3:-}
expected=${4:-}
if [[ ! $region =~ ^[a-z]{2}(-[a-z]+)+-[0-9]$ || ! $name =~ ^[a-z]([a-z0-9-]{0,33}[a-z0-9])?$ ]]; then
  echo "Provide an AWS region, such as eu-central-1, and a name of up to 35 characters." >&2
  exit 2
fi

# 2 vCPU and 8 GB: the largest size AWS lists as Free Tier eligible, and enough for a pilot.
type=m7i-flex.large
disk_gb=50
here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
aws=(aws --region "$region" --no-cli-pager)
tags="[{Key=Name,Value=$name},{Key=project,Value=ensemus}]"

cat <<PLAN
In $region this creates, all named or tagged "$name":
  - one $type server with Ubuntu 24.04 and an encrypted ${disk_gb} GB disk, protected against deletion
  - one fixed public address
  - a firewall open to the web only (ports 80 and 443). Nothing listens for remote logins: you connect
    from the AWS console with Session Manager
  - a permission that lets Session Manager reach this server, and nothing else
These use Free Tier credit, or cost money once it is gone or on an older account.
PLAN
if [[ $action != --apply ]]; then
  echo
  echo "Plan only. Run it again with: $region $name --apply ACCOUNT_ID"
  echo "ACCOUNT_ID is the 12-digit number of the AWS account to use, so it cannot land in another one."
  exit 0
fi

account=$("${aws[@]}" sts get-caller-identity --query Account --output text)
if [[ $account != "$expected" ]]; then
  echo "This session is signed in to account $account, not $expected. Nothing was changed." >&2
  exit 1
fi

existing=$("${aws[@]}" ec2 describe-instances --query 'Reservations[].Instances[].InstanceId' --output text \
  --filters "Name=tag:Name,Values=$name" "Name=instance-state-name,Values=pending,running,stopping,stopped")
if [[ -n $existing ]]; then
  echo "A server named $name already exists ($existing). Nothing was changed." >&2
  exit 1
fi

# The default network every account starts with. A pilot has one server and nothing private beside it.
vpc=$("${aws[@]}" ec2 describe-vpcs --filters Name=is-default,Values=true --query 'Vpcs[0].VpcId' --output text)
if [[ $vpc == None || -z $vpc ]]; then
  echo "This account has no default network in $region. Create one: aws ec2 create-default-vpc" >&2
  exit 1
fi
image=$("${aws[@]}" ssm get-parameter --query Parameter.Value --output text \
  --name /aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id)

role="$name-server"
if ! "${aws[@]}" iam get-role --role-name "$role" > /dev/null 2>&1; then
  "${aws[@]}" iam create-role --role-name "$role" --output text --query Role.RoleName \
    --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
  "${aws[@]}" iam attach-role-policy --role-name "$role" \
    --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
  "${aws[@]}" iam create-instance-profile --instance-profile-name "$role" > /dev/null
  "${aws[@]}" iam add-role-to-instance-profile --instance-profile-name "$role" --role-name "$role"
  # A new permission takes a moment to be known everywhere.
  sleep 15
fi

group=$("${aws[@]}" ec2 describe-security-groups --query 'SecurityGroups[0].GroupId' --output text \
  --filters "Name=group-name,Values=$name-web" "Name=vpc-id,Values=$vpc")
if [[ $group == None || -z $group ]]; then
  group=$("${aws[@]}" ec2 create-security-group --group-name "$name-web" --vpc-id "$vpc" \
    --description "Ensemus: web only" --query GroupId --output text \
    --tag-specifications "ResourceType=security-group,Tags=$tags")
  for port in 80 443; do
    "${aws[@]}" ec2 authorize-security-group-ingress --group-id "$group" --protocol tcp \
      --port "$port" --cidr 0.0.0.0/0 > /dev/null
  done
fi

startup=$(mktemp)
trap 'rm -f "$startup"' EXIT
cat "$here/../gcloud/bootstrap-host.sh" <(tail -n +2 "$here/bootstrap-host.sh") > "$startup"
if command -v cygpath > /dev/null; then startup_file=$(cygpath -m "$startup"); else startup_file=$startup; fi
# The metadata service answers signed requests only, and not through a container, so nothing that runs
# here can borrow the server's own permission.
server=$("${aws[@]}" ec2 run-instances --image-id "$image" --instance-type "$type" \
  --iam-instance-profile "Name=$role" --security-group-ids "$group" --user-data "file://$startup_file" \
  --metadata-options HttpTokens=required,HttpPutResponseHopLimit=1,HttpEndpoint=enabled \
  --block-device-mappings "DeviceName=/dev/sda1,Ebs={VolumeSize=$disk_gb,VolumeType=gp3,Encrypted=true,DeleteOnTermination=false}" \
  --disable-api-termination --query 'Instances[0].InstanceId' --output text \
  --tag-specifications "ResourceType=instance,Tags=$tags" "ResourceType=volume,Tags=$tags")
echo "Server $server is starting."
"${aws[@]}" ec2 wait instance-running --instance-ids "$server"

allocation=$("${aws[@]}" ec2 allocate-address --domain vpc --query AllocationId --output text \
  --tag-specifications "ResourceType=elastic-ip,Tags=$tags")
"${aws[@]}" ec2 associate-address --instance-id "$server" --allocation-id "$allocation" > /dev/null
address=$("${aws[@]}" ec2 describe-addresses --allocation-ids "$allocation" \
  --query 'Addresses[0].PublicIp' --output text)

cat <<DONE

Public address: $address
Connect after about five minutes: AWS console, EC2, Instances, $name, Connect, Session Manager.
Then follow "Install Ensemus" in infrastructure/aws/README.md.
DONE
