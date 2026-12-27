---
layout: page
title: Features
description: What Hegemony can do today, and where it is heading.
---

<div class="features-page">

<p class="features-eyebrow">Features</p>

<h1>Everything a risky change needs, in one platform</h1>

<p class="features-lead">Hegemony runs long infrastructure changes as workflows: with approvals, with a record of what ran on every device, and without losing its place when something restarts.</p>

<h2 class="features-group">Build workflows</h2>

<figure class="shot shot--feature"><a href="/screenshots/run-form.webp"><img src="/screenshots/run-form.webp" alt="The start form of the Announce service prefix flow, filled in" width="2400" height="906" loading="lazy" decoding="async"></a></figure>

<div class="features-grid">
<FeatureCard icon="workflow" title="Visual flow editor">Draw a workflow as a graph of steps, or edit it directly as YAML. Work in a draft, commit it as a new version, and compare versions.</FeatureCard>
<FeatureCard icon="git" title="Branches, loops and parallel paths">Decide, repeat and fan out inside one workflow. Loops can run one by one or in parallel.</FeatureCard>
<FeatureCard icon="copy" title="Reusable flows">Run one flow as a step of another, so common procedures are built once.</FeatureCard>
<FeatureCard icon="form" title="Run forms">Design the form an operator fills in to start a run, with checks on every field.</FeatureCard>
<FeatureCard icon="play" title="Three ways to start">Start a run by hand, on a schedule, or from another system with an incoming webhook.</FeatureCard>
<FeatureCard icon="filter" title="Run limits">Limit how many runs of a flow are active at once and how often they may start.</FeatureCard>
<FeatureCard icon="monitor" title="Step mode">Pause a run before each step while you debug a flow. Look at what the last step did, then let the next one run.</FeatureCard>
</div>

<h2 class="features-group">Run them reliably</h2>

<figure class="shot shot--feature"><a href="/screenshots/monitor.webp"><img src="/screenshots/monitor.webp" alt="Live reachability graphs for two edge routers during a maintenance window" width="2400" height="1500" loading="lazy" decoding="async"></a></figure>

<div class="features-grid">
<FeatureCard icon="repeat" title="Runs that survive restarts">Runs execute on Temporal. They continue after a restart and can wait for days for a maintenance window or a device reload.</FeatureCard>
<FeatureCard icon="clock" title="Maintenance windows">Start and approve a run ahead of time. It does its work only inside the maintenance window you set.</FeatureCard>
<FeatureCard icon="check" title="Approvals">Pause a run until a person approves or rejects it. Pending requests wait in one inbox.</FeatureCard>
<FeatureCard icon="message" title="Approvals from your ticket system">Let a ServiceNow, Jira or GLPI ticket decide an approval. Hegemony asks that system itself, so it needs no inbound connection.</FeatureCard>
<FeatureCard icon="terminal" title="Ready-made steps">Shell commands, network device commands, NETCONF, gNMI and NAPALM, Ansible, Terraform and OpenTofu, HTTP requests, NetBox, ServiceNow, Jira and GLPI tickets, and DNS, HTTP, SNMP and TLS checks.</FeatureCard>
<FeatureCard icon="server" title="Windows servers">Run shell steps on Windows servers over WinRM (Windows Remote Management), with NTLM sign-in.</FeatureCard>
<FeatureCard icon="box" title="Any tool in a container">Run any tool in an isolated container, and limit which network addresses it may reach.</FeatureCard>
<FeatureCard icon="layers" title="Managed Terraform state">The platform stores, locks, versions and encrypts Terraform and OpenTofu state.</FeatureCard>
<FeatureCard icon="chart" title="Connectivity monitors">Watch devices in the background during a change, with live tables and graphs.</FeatureCard>
</div>

<h2 class="features-group">See and prove what happened</h2>

<figure class="shot shot--feature"><a href="/screenshots/audit-log.webp"><img src="/screenshots/audit-log.webp" alt="The audit log with run starts and approvals" width="2400" height="1500" loading="lazy" decoding="async"></a></figure>

<div class="features-grid">
<FeatureCard icon="activity" title="Live progress">Follow the output of every step while the run is in progress.</FeatureCard>
<FeatureCard icon="file" title="Evidence">Keep a record of what actually ran on each device, together with the files a step produced.</FeatureCard>
<FeatureCard icon="search" title="Audit log">A record of who did what and when, with filters.</FeatureCard>
<FeatureCard icon="upload" title="Audit streaming">Send every audit entry to your security monitoring as it happens: Splunk, Elasticsearch, syslog and others.</FeatureCard>
</div>

<h2 class="features-group">Security and access</h2>

<figure class="shot shot--feature"><a href="/screenshots/organizations.webp"><img src="/screenshots/organizations.webp" alt="The organization switcher with four organizations" width="2400" height="938" loading="lazy" decoding="async"></a></figure>

<div class="features-grid">
<FeatureCard icon="shield" title="Single sign-on and roles">Log in through Keycloak. Six roles separate building, running, approving and auditing. Sensitive actions ask for a fresh sign-in.</FeatureCard>
<FeatureCard icon="users" title="Organizations">Keep several teams or customers apart on one installation, each with its own flows, devices and secrets. Copy flows from one to another.</FeatureCard>
<FeatureCard icon="key" title="Secrets stay in a secret store">The database keeps only references. Use the bundled OpenBao, HashiCorp Vault, CyberArk Conjur, Infisical or Doppler, or 1Password or Bitwarden with an optional plugin. Secret values are masked in step output.</FeatureCard>
<FeatureCard icon="lock" title="Trusted hosts and certificates">Each organization manages the SSH host keys and the private certificate authorities it trusts.</FeatureCard>
<FeatureCard icon="code" title="API tokens">Tokens let scripts and other tools call the API.</FeatureCard>
</div>

<h2 class="features-group">Inventory and integrations</h2>

<figure class="shot shot--feature"><a href="/screenshots/inventory.webp"><img src="/screenshots/inventory.webp" alt="The device inventory with devices from a local and a Git source" width="2400" height="1062" loading="lazy" decoding="async"></a></figure>

<div class="features-grid">
<FeatureCard icon="server" title="Inventory">Manage devices and sites in Hegemony, or bring them in from NetBox or a Git repository. Optional plugins add more sources, such as ServiceNow, Nautobot and Infrahub. Target devices by hand or by a query.</FeatureCard>
<FeatureCard icon="download" title="Git">Keep flows and their attached files in Git repositories, and sync them with push and pull. A step can also use files from a repository: the run pins one commit, so every step reads the same version.</FeatureCard>
<FeatureCard icon="exchange" title="Configuration Exchange">Export and import the platform configuration as YAML, and back it up to Git on a schedule.</FeatureCard>
<FeatureCard icon="bell" title="Notifications">Email, outgoing webhooks, and Slack, Microsoft Teams, Discord, Telegram, Pushover and more through Shoutrrr URLs. Ready-made presets, such as Webex, are included.</FeatureCard>
<FeatureCard icon="storage" title="File repositories">Keep large files on S3-compatible storage, sorted in folders. Drag files in to upload them; an upload continues after the connection drops.</FeatureCard>
<FeatureCard icon="zap" title="Plugins">Steps, inventory sources, notification channels, secret stores, approval systems and audit log destinations are plugins, so you can add your own.</FeatureCard>
</div>

<h2 id="roadmap" class="features-heading">Roadmap</h2>

<p class="features-note">Where Hegemony is heading. These items are planned, not built yet, and the list is not a schedule or a commitment.</p>

<div class="features-grid">
<FeatureCard planned icon="upload" title="Device software upgrades">Steps that stage an image, install it, verify the running version, and roll back on failure.</FeatureCard>
<FeatureCard planned icon="server" title="More platforms">Support for more platforms: network devices, servers and other systems.</FeatureCard>
<FeatureCard planned icon="key" title="Short-lived credentials">Credentials issued for one run, such as short-lived SSH certificates and one-time passwords.</FeatureCard>
<FeatureCard planned icon="message" title="Approvals from chat">Approve or reject a waiting run from a chat tool.</FeatureCard>
<FeatureCard planned icon="chart" title="More checks">More connectivity monitor checks, such as TLS handshake, SSH banner and NETCONF.</FeatureCard>
<FeatureCard planned icon="layers" title="Workers in separate network zones">Run steps on workers inside a separate network zone, such as a DMZ. The worker connects out to the platform, so the platform needs no inbound connection into the zone.</FeatureCard>
<FeatureCard planned icon="storage" title="VM templates for vCenter">Build VMware VM templates in a flow, store them in Hegemony, and let vCenter subscribe to them as a Content Library.</FeatureCard>
</div>

</div>
