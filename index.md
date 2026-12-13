---
# https://vitepress.dev/reference/default-theme-home-page
layout: home
title: Deterministic infrastructure workflows

hero:
  name: Hegemony
  text: Deterministic infrastructure workflows
  tagline: A proof-of-execution platform for deterministic, long-running infrastructure automation — built on Temporal with a declarative Flow Engine.
  image:
    src: /brand/logo-stacked.png
    alt: Hegemony
  actions:
    - theme: brand
      text: Get Started
      link: /docs/
    - theme: alt
      text: View on GitHub
      link: https://github.com/hegemony-sh/hegemony
    - theme: alt
      text: Try the demo
      link: "#try-the-demo"

features:
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></svg>'
    title: Declarative Flow Engine
    details: Define workflows in YAML and compose fork/join graphs with pluggable handlers — no orchestration glue to write.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>'
    title: Deterministic Execution
    details: Reliable, resumable, fault-tolerant runs powered by Temporal. Long-running operations survive restarts and resume exactly where they left off.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
    title: Real-time Observability
    details: Server-Sent Events stream live, step-by-step progress to the UI, backed by a persistent audit trail for review and debugging.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'
    title: Run Anything in Containers
    details: Execute arbitrary tooling in isolated containers via container.run steps — mount workflow attachments without bespoke handlers.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>'
    title: Pluggable Inventory
    details: Target devices from the built-in inventory, or add inventory provider plugins for external sources such as NetBox.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>'
    title: Git-backed Workflow Definitions
    details: Version workflow definitions per repository — push, pull, or continuously sync individual workflows and their attachments with Git.

  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>'
    title: Configuration Exchange
    details: Import and export the platform configuration as YAML, and back it up to Git on a schedule.

  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/></svg>'
    title: Connectivity Monitors
    details: Run background health and connectivity probes against device roles or addresses, collected as time-series with live tables and graphs.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>'
    title: Keycloak SSO &amp; RBAC
    details: Enterprise authentication via Keycloak OIDC with centralized, role-based access control (admin, editor, operator, auditor, viewer, approver). Editors build workflows, operators run them.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>'
    title: Secrets Management
    details: Pluggable secret backends, with OpenBao bundled. The database stores only references to secrets, not their values.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>'
    title: Notifications &amp; Webhooks
    details: Event-driven notifications and webhooks integrate Hegemony with your existing alerting and automation pipelines.
---

<div class="showcase-section">
  <p class="showcase-eyebrow">From the demo</p>
  <h2 class="showcase-title">One run, from request to proof</h2>
  <p class="showcase-lead">These screens come from the demo lab: a fictional operator changing its routers with Hegemony.</p>
  <figure class="shot shot--hero"><a href="/screenshots/run-live.webp"><img src="/screenshots/run-live.webp" alt="A maintenance window run waiting for approval, with its graph and live router output" width="2400" height="1500" loading="lazy" decoding="async"></a><figcaption>A maintenance window on the Delphi edge routers: traffic drained, reachability watched, and the run waiting for approval to close. The live router output is on the right.</figcaption></figure>
  <div class="showcase-rows">
    <div class="showcase-row"><div class="showcase-text"><h3>Draw the change</h3><p>Every change is a flow: evidence before, the change, evidence after, and a check that it worked. Any failure ends in one clear place.</p></div><figure class="shot"><a href="/screenshots/flow-editor.webp"><img src="/screenshots/flow-editor.webp" alt="The flow editor showing the Announce service prefix flow" width="2400" height="692" loading="lazy" decoding="async"></a></figure></div>
    <div class="showcase-row"><div class="showcase-text"><h3>A second pair of eyes</h3><p>The run stops until an approver signs off. Operators run changes, approvers approve them, and nobody does both.</p></div><figure class="shot"><a href="/screenshots/approvals.webp"><img src="/screenshots/approvals.webp" alt="The approvals inbox with two pending requests" width="2400" height="710" loading="lazy" decoding="async"></a></figure></div>
    <div class="showcase-row"><div class="showcase-text"><h3>Proof of what changed</h3><p>Hegemony keeps each router&#39;s configuration before and after the change, and shows exactly what the change added.</p></div><figure class="shot"><a href="/screenshots/evidence-diff.webp"><img src="/screenshots/evidence-diff.webp" alt="Before and after configuration of an edge router, with the two added lines highlighted" width="2400" height="982" loading="lazy" decoding="async"></a></figure></div>
  </div>
</div>

<div class="demo-section" id="try-the-demo">
  <p class="demo-eyebrow">Try the demo</p>
  <div class="demo-card">

## Run the full demo locally

One command starts the Hegemony platform on your machine next to a small
lab: a fictional operator's network of simulated routers and servers, a Git
server and a mail sink. The operator, “Amphictyon Networks”, runs the network
for the city-states of ancient Greece, and five short stories show what
Hegemony is for: changes that need a second pair of eyes, long runs that
survive a restart, many customers on one platform, OpenTofu with approvals,
and Ansible backups into Git:

```sh
curl -fsSL https://hegemony.sh/install.sh | sh
```

<InstallRecording />

The installer fetches the platform and the demo, checks the result and
prints where to log in: Hegemony runs at `http://localhost:8080`. It always
installs the newest stable demo release and the platform release that demo
pins, never a prerelease. Lifecycle commands, the walkthrough and
uninstalling are in
[hegemony-sh/hegemony-demo](https://github.com/hegemony-sh/hegemony-demo).

### What you need

- **An x86-64 machine**: Linux on x86-64, an Intel Mac with Docker Desktop,
  or Windows with WSL 2 and Docker Desktop's WSL integration turned on for
  your distribution. The images are built for x86-64 (amd64) only, so ARM64
  machines, Apple Silicon Macs included, are not supported: the installer
  stops on them.
- **Docker with the Compose plugin 2.24 or newer.**
- **Memory and disk for Docker**: at least 6 GiB of memory (8 GiB
  recommended) and 15 GiB of free disk (25 GiB recommended; the images take
  about 6 GB).
- **Tools**: `git`, `curl` and `bash`; [go-task](https://taskfile.dev/) is
  optional.
- **Free ports on 127.0.0.1**: 8080, 8081, 8025, 9000, 3000 and 8182.

Check a machine without installing anything:

```sh
curl -fsSL https://hegemony.sh/install.sh | sh -s -- --preflight
```

Or download the installer, read it and check it against the release
checksums before you run it:

```sh
curl -fsSLO https://github.com/hegemony-sh/hegemony-demo/releases/latest/download/install.sh
curl -fsSLO https://github.com/hegemony-sh/hegemony-demo/releases/latest/download/SHA256SUMS
# On macOS: shasum -a 256 -c SHA256SUMS && less install.sh
sha256sum -c SHA256SUMS && less install.sh
```

Both files come from the same GitHub release, and the installer opens for
reading only if the check passes. Once you have read it, run `sh install.sh`
(add `--help` to see its options first).

<p class="demo-note">The demo generates one password for all its users on
your machine. It is for local evaluation only — never expose the stack to a
network.</p>

  </div>
</div>

<div class="sponsor-section">
  <p class="sponsor-eyebrow">Open source, backed by Rexonix</p>
  <div class="sponsor-card">
    <div>
      <h2>Open source project. Sponsored by Rexonix.</h2>
      <p>
        Hegemony is released as open source software under the AGPL-3.0-or-later
        license. Ongoing development is sponsored by
        <a href="https://rexonix.cz/" target="_blank" rel="noreferrer">Rexonix s.r.o.</a>
      </p>
    </div>
    <a
      class="sponsor-logo"
      href="https://rexonix.cz/"
      target="_blank"
      rel="noreferrer"
      aria-label="Rexonix s.r.o."
    >
      <img src="/sponsors/rexonix-logo.png" alt="Rexonix s.r.o. logo" />
    </a>
  </div>
</div>
