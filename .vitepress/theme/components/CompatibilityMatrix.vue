<!--
SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { releaseData, repoName } from "../release-data";

// The compatibility matrix on docs/compatibility.md and
// cs/docs/compatibility.md. Every value comes from the stable platform
// release's hegemony-release.json manifest and pyproject.toml, read when the
// site is built (scripts/resolve-release.mjs); nothing here is a list kept by
// hand. Each package shows its own version: a plugin repository's release
// version and the versions of the packages in it can differ.
const { lang } = useData();
const czech = computed(() => lang.value === "cs-CZ");
const data = releaseData;
const compatibility = data?.compatibility ?? null;
const shortCommit = (sha: string) => sha.slice(0, 12);

function status(bundled: boolean | null): string {
  if (bundled === true) return czech.value ? "V obrazech" : "Bundled";
  if (bundled === false) return czech.value ? "Volitelný" : "Optional";
  return czech.value ? "Neznámé" : "Unknown";
}
</script>

<template>
  <div class="release-data" data-testid="compatibility-matrix">
    <div v-if="!data || !data.stable || !compatibility" class="custom-block warning">
      <p v-if="czech">
        Údaje o kompatibilitě v tomto sestavení chybí: vznikají při sestavení webu z manifestu
        <code>hegemony-release.json</code> stabilního vydání.
      </p>
      <p v-else>
        This build has no compatibility data: it is generated when the site is built, from the
        stable release's <code>hegemony-release.json</code> manifest.
      </p>
    </div>
    <template v-else>
      <p>
        {{ czech ? "Platforma" : "Platform" }}
        <a :href="data.stable.release"><strong>Hegemony {{ data.stable.version }}</strong></a>
        · <code>{{ data.stable.tag }}</code> ({{ shortCommit(data.stable.commit) }})
      </p>

      <h3 :id="czech ? 'obrazy-kontejneru' : 'container-images'">
        {{ czech ? "Obrazy kontejnerů" : "Container images" }}
      </h3>
      <p>
        {{ czech ? "Jen pro linux/amd64 (x86-64)." : "Built for linux/amd64 (x86-64) only." }}
      </p>
      <ul>
        <li v-for="(image, name) in data.stable.images" :key="name">
          <code>{{ image }}</code>
        </li>
      </ul>

      <h3 :id="czech ? 'sdk-pluginu' : 'plugin-sdks'">
        {{ czech ? "SDK pluginů" : "Plugin SDKs" }}
      </h3>
      <table>
        <thead>
          <tr>
            <th>{{ czech ? "Balíček" : "Package" }}</th>
            <th>{{ czech ? "Otestovaná verze" : "Tested version" }}</th>
            <th>{{ czech ? "Rozsah deklarovaný platformou" : "Range the platform declares" }}</th>
            <th>{{ czech ? "Repozitář" : "Repository" }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sdk in compatibility.sdks" :key="sdk.name">
            <td>
              <a :href="sdk.pypi"><code>{{ sdk.name }}</code></a>
            </td>
            <td>{{ sdk.version }}</td>
            <td><code v-if="sdk.range">{{ sdk.range }}</code><span v-else>—</span></td>
            <td>{{ sdk.repo ? repoName(sdk.repo) : "—" }}</td>
          </tr>
        </tbody>
      </table>

      <template v-for="plugin in compatibility.plugins" :key="plugin.repo">
        <h3 :id="repoName(plugin.repo)">{{ repoName(plugin.repo) }}</h3>
        <p>
          {{ czech ? "Připnuté vydání" : "Pinned release" }}
          <a :href="plugin.release"><strong>{{ plugin.tag }}</strong></a>
          ({{ shortCommit(plugin.commit) }})
          <template v-if="plugin.latest?.newer">
            ·
            <span v-if="czech">
              novější vydání <a :href="plugin.latest.release">{{ plugin.latest.tag }}</a> je k
              dispozici samostatně a s Hegemony {{ data.stable.version }} není otestované
            </span>
            <span v-else>
              newer release <a :href="plugin.latest.release">{{ plugin.latest.tag }}</a> is
              independently available, untested with Hegemony {{ data.stable.version }}
            </span>
          </template>
        </p>
        <table>
          <thead>
            <tr>
              <th>{{ czech ? "Balíček" : "Package" }}</th>
              <th>{{ czech ? "Otestovaná verze" : "Tested version" }}</th>
              <th>{{ czech ? "Instalace" : "Install" }}</th>
              <th>{{ czech ? "Rozsah deklarovaný platformou" : "Range the platform declares" }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pkg in plugin.packages" :key="pkg.name">
              <td>
                <a :href="pkg.pypi"><code>{{ pkg.name }}</code></a>
              </td>
              <td>{{ pkg.version }}</td>
              <td>
                {{ status(pkg.bundled) }}
                <span v-if="pkg.via" class="release-data__muted">
                  ({{ czech ? "jako závislost" : "as a dependency of" }} <code>{{ pkg.via }}</code>)
                </span>
              </td>
              <td><code v-if="pkg.range">{{ pkg.range }}</code><span v-else>—</span></td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-if="data.unpinned.length > 0">
        <h3 :id="czech ? 'nepripnute-repozitare' : 'not-pinned'">
          {{ czech ? "Repozitáře, které žádné vydání nepřipíná" : "Not pinned by any release" }}
        </h3>
        <ul>
          <li v-for="item in data.unpinned" :key="item.repo">
            <a :href="`https://github.com/${item.repo}`">{{ repoName(item.repo) }}</a>
            <template v-if="item.latest">
              · <a :href="item.latest.release">{{ item.latest.tag }}</a></template
            >
            ·
            {{
              czech
                ? "žádné vydání platformy ho zatím nepoužívá; kompatibilita není deklarována"
                : "no platform release uses it yet; no compatibility is declared"
            }}
          </li>
        </ul>
      </template>
    </template>
  </div>
</template>
