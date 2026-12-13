---
description: Which plugin releases, package versions and SDKs the current stable Hegemony release was built and tested with.
---

# Compatibility

This overview is generated when the site is built, from the
`hegemony-release.json` manifest the current stable platform release attaches
and from the platform's `pyproject.toml` at the same tag. Nothing in it is
kept by hand.

How to read it:

- **Tested version**: the version of each package in the plugin release the
  platform release pins. The platform release was built and tested with
  exactly these. A plugin repository's release version and the versions of
  the packages in it can differ: each package keeps the version of the
  release that last changed it, and the step SDK has a version of its own.
- **Bundled**: installed in the platform's container images, because the platform requires
  it or a package it requires depends on it.
- **Optional**: published in the same pinned release but not in the images;
  install it yourself (the demo installs all of them). It is the version
  tested with this platform release.
- **Range the platform declares**: the versions the platform's own
  requirements admit. A version inside the range but other than the tested one
  is allowed by the requirement, not tested.
- **Independently available**: a plugin release newer than the pinned one.
  It is published and usable with a later platform release, but it is
  **untested** with this one. Do not assume the newest plugin release works
  with every platform release.

<CompatibilityMatrix />

## Where this comes from

- The platform pins one release of each plugin repository in
  [`.github/plugin-pins.json`](https://github.com/hegemony-sh/hegemony/blob/main/.github/plugin-pins.json);
  its release gate refuses a pin that is not a released tag and writes the
  manifest this page reads. See the
  [release process](/docs/platform/development/release-process#release-train-plugins--host--demo).
- What changes are compatible within a major version is in the
  [Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy);
  the plugin contracts are in [Compatibility Rules](/docs/platform/development/compatibility).
- The matching demo and demo inventory releases are on the
  [releases page](/docs/releases).
