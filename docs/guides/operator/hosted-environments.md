---
title: Hosted environments
audience: operator
area: op-run
tickets: [OPS-20]
modes: [cloud, byom]
status: not_in_product
sources: []
tests: []
---

# Hosted environments

This is not in the product yet.

No hosted staging or production environment exists, and nothing here builds one. No pipeline deploys a release, and no managed database or tested hosted restore is set up.

The repository does have scripts that prepare **one server** on AWS or Google Cloud, for a pilot with generated data. Their steps are in `infrastructure/aws/README.md` and `infrastructure/gcloud/README.md`. One server is one point of failure, and it is not a place for real customers. The files in `infrastructure/autoscaling` are templates that cannot be applied as they are.
