# Run Ensemus on AWS

One Ubuntu server for a pilot or for people testing. It runs the same release as [Google Compute Engine](../gcloud/README.md), and everything after the server exists is the same there and here. `provision.sh` has been checked in its plan mode only. Nobody has run it with `--apply` yet.

## What it costs

|                    | AWS                                                                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server             | `m7i-flex.large`: 2 vCPU, 8 GB. AWS [lists it as Free Tier eligible](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html) |
| New account credit | 100 USD at sign-up, and up to 100 USD more for trying set services                                                                                 |
| Free plan          | Ends after 6 months, or when the credit is used, whichever is first                                                                                |

Left running all day, the server, its address and its disk use roughly 90 USD of credit a month in Frankfurt, so 100 USD lasts about a month and 200 USD about two. Stopping the server at night uses less. Check the price for your region before you start, because this is an estimate from December 2026.

**When a free plan ends, AWS closes the account and you lose the server and its data** unless you move to a paid plan. Take a backup first. The credit is for people who have never had an AWS account.

A running platform with nobody on it used under 2 GB of memory when measured. Building its images needs more, so `bootstrap-host.sh` adds 8 GB of swap. How many people at once this size serves has not been measured.

## Sharing an AWS account with something else

A separate account is cleanest. If Ensemus has to share one, give it a user of its own that cannot reach the rest:

1. In **IAM, Policies, Create policy, JSON**, paste [`deployer-policy.json`](deployer-policy.json) and name it `ensemus-deployer`.
2. In **IAM, Users, Create user**, name it `ensemus-deployer`, give it console access, and attach that policy and the AWS managed policy `SignInLocalDevelopmentAccess`. Attach nothing else.
3. Sign in as that user, turn on two-step sign-in, and use it for everything below.

It can create one kind of server in `eu-central-1` and manage only what is tagged `project: ensemus`. Every storage, database and content delivery action is refused outright, whatever else the account allows. The server itself gets Session Manager access and nothing more. The policy names the region, so change it there too if you choose another.

Both share one bill. Set a monthly budget with an email alert in **Billing, Budgets** before you start.

## Create the server

Sign in to the AWS console as an administrator, or as `ensemus-deployer` in a shared account, and never as the root user. Choose a region near your testers, such as `eu-central-1` (Frankfurt). Open CloudShell, get this repository, check out the release you chose, and read the plan:

```bash
bash infrastructure/aws/provision.sh eu-central-1 ensemus
```

Then create it, with your own 12-digit account number in place of this one. It stops if the session is signed in to any other account:

```bash
bash infrastructure/aws/provision.sh eu-central-1 ensemus --apply 123456789012
```

It prints a public address. Only web traffic can reach the server. To work on it, open **EC2, Instances, ensemus, Connect, Session Manager** in the console, then run `sudo su - ubuntu`.

## Install Ensemus

Follow [Install the chosen release](../gcloud/README.md#install-the-chosen-release) and [Verify and hand over](../gcloud/README.md#verify-and-hand-over). They are the same on this server. Building takes longer than on the larger Google machine, so allow half an hour and use `--wait-timeout 900`.

For people testing, fill the new workspace with the invented company from any computer with this repository and Node 24, using a setup code from the [first owner guide](../../docs/guides/operator/first-owner.md):

```bash
ENSEMUS_SETUP_CODE=the-code node infrastructure/scripts/demo-seed.mjs --base https://YOUR_ADDRESS
```

## Stop and remove it

Stopping the server in the console stops its hourly charge. Its disk and address still use credit. To remove everything: turn off termination protection, terminate the server, then delete its volume, release its address, and delete the `ensemus-web` security group and the `ensemus-server` role. The volume is kept on purpose when the server goes, so delete it only once you are sure.
