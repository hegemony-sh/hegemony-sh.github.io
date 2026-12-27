---
description: The current stable Hegemony release, the prereleases, the matching demo and the upgrade and security support policies.
---

# Releases

Hegemony uses [semantic versioning](https://semver.org/). Everything on this
page that names a version is read from the platform's GitHub Releases when
the site is built, so it changes when a new release is published, without an
edit here.

<ReleaseChannels />

## Which release to use

- **Stable releases** are the ones to install. The installer, the
  documentation on this site and the [compatibility overview](/docs/compatibility)
  all follow the newest stable release.
- **Prereleases** (release candidates, `X.Y.Z-rc.N`) are published for testing
  before a stable release. Nothing installs one unless you name it yourself.
- Every release lists its changes in its release notes on
  [GitHub](https://github.com/hegemony-sh/hegemony/releases), and the full
  history is in the
  [changelog](https://github.com/hegemony-sh/hegemony/blob/main/CHANGELOG.md).

## Upgrading

Within one major version an upgrade is in place, database migrations
included, also when you skip releases in between. Across a major version,
upgrade to the newest release of your current major version first, then to the
next one. The [Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy)
says what stays compatible and how much notice a deprecation gets. Read the
release notes of every release you upgrade across. The steps are in
[Upgrading Hegemony](/docs/platform/operations/upgrading).

To upgrade the demo, run its installer again.

## Security support

Which versions receive security fixes, and for how long, is defined in the
platform's [security policy](https://github.com/hegemony-sh/hegemony/blob/main/SECURITY.md#supported-versions).
That page is the only source for it; this site does not add any commitment.
Report a vulnerability privately as it describes, never in a public issue.
