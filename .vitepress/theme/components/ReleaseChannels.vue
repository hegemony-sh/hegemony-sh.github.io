<!--
SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { formatDate, releaseData } from "../release-data";

// The release channels on docs/releases.md and cs/docs/releases.md, from the
// release data the build resolved (scripts/resolve-release.mjs): the
// recommended stable release, the prereleases newer than it, the demo that
// runs it and what the public installer installs today.
const { lang } = useData();
const czech = computed(() => lang.value === "cs-CZ");
const data = releaseData;
const date = (iso: string | null) => formatDate(iso, lang.value);

const installerMatches = computed(
  () => !data?.demo.installer || data.demo.installer.platform === data?.stable?.version,
);
</script>

<template>
  <div class="release-data" data-testid="release-channels">
    <div v-if="!data || !data.stable" class="custom-block warning">
      <p v-if="czech">
        Údaje o vydáních v tomto sestavení chybí: vznikají při sestavení webu
        (<code>scripts/resolve-release.mjs</code>). Všechna vydání jsou na
        <a href="https://github.com/hegemony-sh/hegemony/releases">GitHubu</a>.
      </p>
      <p v-else>
        This build has no release data: it is generated when the site is built
        (<code>scripts/resolve-release.mjs</code>). Every release is on
        <a href="https://github.com/hegemony-sh/hegemony/releases">GitHub</a>.
      </p>
    </div>
    <template v-else>
      <table>
        <tbody>
          <tr>
            <th scope="row">
              {{ czech ? "Doporučené stabilní vydání" : "Recommended stable release" }}
            </th>
            <td>
              <a :href="data.stable.release"><strong>Hegemony {{ data.stable.version }}</strong></a>
              <span class="release-data__muted">
                · {{ czech ? "vydáno" : "released" }} {{ date(data.stable.published) }}</span
              >
            </td>
          </tr>
          <tr>
            <th scope="row">
              {{ czech ? "Dokumentace na tomto webu" : "Documentation on this site" }}
            </th>
            <td>
              <template v-if="data.docs.channel === 'stable'">
                Hegemony {{ data.docs.version }} ({{ czech ? "zdroj" : "source" }}
                <code>{{ data.docs.platform.ref }}</code>)
              </template>
              <template v-else>
                {{ czech ? "Vývojové sestavení z" : "Development build from" }}
                <code>{{ data.docs.platform.ref }}</code>
              </template>
            </td>
          </tr>
          <tr>
            <th scope="row">{{ czech ? "Odpovídající demo" : "Matching demo" }}</th>
            <td>
              <template v-if="data.demo.match">
                <a :href="data.demo.match.release">hegemony-demo {{ data.demo.match.tag }}</a>
                <template v-if="data.demo.match.inventory">
                  ·
                  <a :href="data.demo.match.inventory.release"
                    >hegemony-demo-inventory {{ data.demo.match.inventory.tag }}</a
                  >
                </template>
              </template>
              <template v-else>
                {{
                  czech
                    ? "Demo toto vydání zatím nepřevzalo."
                    : "The demo has not adopted this release yet."
                }}
              </template>
            </td>
          </tr>
          <tr v-if="data.demo.installer">
            <th scope="row">
              {{ czech ? "Co instaluje" : "What" }} <code>hegemony.sh/install.sh</code>
              {{ czech ? "" : "installs" }}
            </th>
            <td>
              <a :href="data.demo.installer.release">hegemony-demo {{ data.demo.installer.tag }}</a>
              <template v-if="data.demo.installer.platform">
                · {{ czech ? "platforma" : "platform" }} {{ data.demo.installer.platform }}
              </template>
              <p v-if="!installerMatches" class="release-data__note">
                {{
                  czech
                    ? "Instalátor ještě instaluje starší vydání platformy; demo nové vydání přebírá po svém vlastním vydání."
                    : "The installer still installs an older platform release; the demo moves to the new one with its own release."
                }}
              </p>
            </td>
          </tr>
        </tbody>
      </table>

      <h3 :id="czech ? 'predbezna-vydani' : 'prereleases'">
        {{ czech ? "Předběžná vydání" : "Prereleases" }}
      </h3>
      <p v-if="czech">
        Kandidáti na vydání (<code>-rc.N</code>) slouží k testování před stabilním vydáním.
        Instalátor ani tato dokumentace je nepoužívají, dokud si je výslovně nevyberete.
      </p>
      <p v-else>
        Release candidates (<code>-rc.N</code>) are for testing before a stable release. Neither the
        installer nor this documentation uses one unless you choose it explicitly.
      </p>
      <ul v-if="data.prereleases.length > 0">
        <li v-for="item in data.prereleases" :key="item.tag">
          <a :href="item.release">{{ item.version }}</a>
          <span class="release-data__muted"> · {{ date(item.published) }}</span>
        </li>
      </ul>
      <p v-else>
        {{
          czech
            ? "Žádné předběžné vydání není novější než stabilní vydání."
            : "No prerelease is newer than the stable release."
        }}
      </p>

      <h3 :id="czech ? 'nedavna-stabilni-vydani' : 'recent-stable-releases'">
        {{ czech ? "Nedávná stabilní vydání" : "Recent stable releases" }}
      </h3>
      <ul>
        <li v-for="item in data.recent" :key="item.tag">
          <a :href="item.release">{{ item.version }}</a>
          <span class="release-data__muted"> · {{ date(item.published) }}</span>
        </li>
      </ul>
      <p class="release-data__muted">
        {{ czech ? "Údaje k" : "Data as of" }} {{ date(data.generated) }}.
      </p>
    </template>
  </div>
</template>
