---
description: Where to start with Hegemony - the demo, a self-hosted evaluation, a production deployment - and where each next step is documented.
---

# Choose your path

Hegemony can run in several ways. They are not the same thing, so pick the
one that matches what you want to do.

| You want to                                 | Use                                                              | Is it for real work?                                   |
| ------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| See what Hegemony does, on your own machine | [The demo](#try-the-demo)                                        | No. Fictional network, one shared password, local only |
| Change Hegemony's own code                  | [The development environment](#develop-hegemony)                 | No. Development defaults throughout                    |
| Try Hegemony against your own lab devices   | [A self-hosted evaluation](#evaluate-on-your-own-infrastructure) | A lab or pilot, not production                         |
| Run Hegemony for your team                  | [A production deployment](#prepare-a-production-deployment)      | Yes, once the hardening guide is done                  |

Hegemony's maturity is stated in the
[platform README](https://github.com/hegemony-sh/hegemony#status): it is
lab-proven, not yet proven in production. Pilot it in a lab first.

## Try the demo

One command installs the platform next to a small simulated lab and five
guided stories. The requirements, the preflight check and the command are on
the [home page](/#try-the-demo); the walkthrough, the lifecycle commands and
troubleshooting are in
[hegemony-sh/hegemony-demo](https://github.com/hegemony-sh/hegemony-demo).

The demo is a demonstration, not a deployment: its credentials are public
knowledge and its devices are fictional. Never expose it to a network you do
not control.

- **Upgrade the demo**: run the installer again; it moves the checkout to the
  newest stable demo release.
- **Remove the demo**: `./demo uninstall` in the demo directory deletes its
  containers, data, images and installed files (it asks first).

## Develop Hegemony

To change the platform or a plugin, follow the platform's
[CONTRIBUTING.md](https://github.com/hegemony-sh/hegemony/blob/main/CONTRIBUTING.md):
it sets up the development stack (`task compose:dev:up`) next to the plugin
repositories. To try a platform change inside the demo, see
[Demo Environment](/docs/platform/demo#try-a-platform-change-in-the-demo).

## Evaluate on your own infrastructure

There is no one-command installer for a clean evaluation instance yet: the
installer always installs the demo, with its lab and demo data. To evaluate
Hegemony against your own lab devices, run the platform's own Compose stack
from a [stable release](/docs/releases):

1. **Start the platform** as
   [Self-Hosted Evaluation](/docs/platform/deployment/evaluation) describes:
   what the host needs, the settings to fill in and the first sign-in. Read
   the [credentials](/docs/platform/deployment/production-hardening#credentials)
   section of the hardening guide before the first start.
2. **Check the versions** you run against the
   [compatibility overview](/docs/compatibility): the images and the plugin
   packages of one platform release are tested together.
3. **Connect an inventory source**: add devices by hand
   ([Devices](/docs/platform/guides/devices)) or connect NetBox or a Git
   repository ([Inventory Providers](/docs/platform/guides/inventory-providers)).
4. **Configure a secret backend**: the bundled OpenBao, HashiCorp Vault or
   another supported store
   ([Secrets Management](/docs/platform/features/secrets)).
5. **Run a first read-only flow**: build a flow that only collects output
   from a device, such as `show version`
   ([Building Flows](/docs/platform/guides/flows),
   [Running Flows](/docs/platform/guides/runs)). Keep changes to devices for
   later, behind an [approval](/docs/platform/guides/approvals).

## Prepare a production deployment

- **Harden it**: [Production Hardening](/docs/platform/deployment/production-hardening),
  including its checklist, and the
  [Threat Model](/docs/platform/architecture/threat-model).
- **Know its limits**: [Intended Use and Limitations](/docs/platform/operations/intended-use).
- **Plan upgrades**: within a major version an upgrade is in place, migrations
  included. [Upgrading Hegemony](/docs/platform/operations/upgrading) has the
  steps and what to check for each version, and the
  [Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy)
  says what stays compatible. Read the release notes on the
  [releases page](/docs/releases) too. Temporal has its own procedure: [Upgrading Temporal](/docs/platform/operations/temporal-upgrade).
- **Back up**: the platform keeps its state in PostgreSQL, the object store
  and the secret store. [Backup and Restore](/docs/platform/operations/backup-and-restore)
  lists what to back up and the order to restore it in; adapt it to your
  stack. The platform configuration can also be exported to Git on a schedule
  ([Configuration Exchange](/docs/platform/guides/configuration-exchange)).
- **Remove it**: first revoke the API tokens and the credentials the instance
  held for devices and secret stores
  ([Taking an instance out of service](/docs/platform/operations/intended-use#taking-an-instance-out-of-service)).
  Stopping the Compose stack keeps its volumes; removing the volumes deletes
  all data. The steps are in
  [Removing Hegemony](/docs/platform/operations/removal).

## Get help

- **Community support** is best effort, through GitHub Discussions and
  issues: see [SUPPORT.md](https://github.com/hegemony-sh/hegemony/blob/main/SUPPORT.md).
- **Security issues** are reported privately: see
  [SECURITY.md](https://github.com/hegemony-sh/hegemony/blob/main/SECURITY.md).
- **Commercial support**: Hegemony is developed by
  [Rexonix s.r.o.](https://rexonix.cz/). To ask about commercial support,
  write to [contact@hegemony.sh](mailto:contact@hegemony.sh).
