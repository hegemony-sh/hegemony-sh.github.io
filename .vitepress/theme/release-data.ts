// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The release data scripts/resolve-release.mjs writes to
// .vitepress/generated/release.json, injected at build time by
// .vitepress/config.ts (vite define). null in a build where the resolver did
// not run: the components then say the data is missing instead of showing
// anything made up.

export interface ReleaseSummary {
  tag: string;
  version: string;
  published: string | null;
  release: string;
}

export interface PackageEntry {
  name: string;
  version: string;
  pypi: string;
  bundled: boolean | null;
  /** The required package that pulls this one in; null when required directly. */
  via: string | null;
  range: string | null;
}

export interface PluginEntry {
  repo: string;
  tag: string;
  commit: string;
  release: string;
  packages: PackageEntry[];
  latest: { tag: string; release: string; newer: boolean } | null;
}

export interface SdkEntry {
  name: string;
  version: string;
  pypi: string;
  repo: string | null;
  range: string | null;
}

export interface ReleaseData {
  schema: 1;
  generated: string;
  docs: {
    channel: "stable" | "ref";
    version: string;
    platform: { repo: string; ref: string; commit: string | null };
    plugins: { repo: string; tag: string | null; ref: string };
  };
  stable: (ReleaseSummary & { commit: string; images: Record<string, string> }) | null;
  prereleases: ReleaseSummary[];
  recent: ReleaseSummary[];
  demo: {
    match:
      | (ReleaseSummary & {
          inventory: { tag: string; release: string; published: string | null } | null;
        })
      | null;
    installer: (ReleaseSummary & { platform: string | null }) | null;
  };
  compatibility: { plugins: PluginEntry[]; sdks: SdkEntry[]; requirementsKnown: boolean } | null;
  unpinned: { repo: string; latest: { tag: string; release: string } | null }[];
  warnings: string[];
}

// oxlint-disable-next-line no-underscore-dangle -- a vite define, named like the others
declare const __RELEASE_DATA__: ReleaseData | null;

export const releaseData: ReleaseData | null = __RELEASE_DATA__;

/** "hegemony-sh/hegemony-step-plugins" -> "hegemony-step-plugins". */
export const repoName = (repo: string) => repo.split("/").pop() ?? repo;

/** An ISO time as a date, in the page's language. */
export function formatDate(iso: string | null, lang: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(lang === "cs-CZ" ? "cs-CZ" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
