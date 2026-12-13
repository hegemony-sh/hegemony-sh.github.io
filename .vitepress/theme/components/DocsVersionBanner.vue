<!--
SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from "vue";
import { useData, useRoute } from "vitepress";
import { releaseData } from "../release-data";

// Above every documentation page: which platform release the page
// documents. The version comes from the release data the build resolved
// (scripts/resolve-release.mjs), never from text in this repository, so a
// new stable release changes it without an edit here.
const { lang } = useData();
const route = useRoute();
const czech = computed(() => lang.value === "cs-CZ");

const show = computed(() => releaseData !== null && /^\/(cs\/)?docs\//.test(route.path));
const docs = releaseData?.docs;
const development = docs?.channel === "ref";
const releasesLink = computed(() => (czech.value ? "/cs/docs/releases" : "/docs/releases"));
</script>

<template>
  <aside
    v-if="show && docs"
    class="docs-version-banner"
    :class="{ 'docs-version-banner--development': development }"
    data-testid="docs-version-banner"
  >
    <template v-if="!development">
      <span v-if="czech">
        Dokumentace pro <strong>Hegemony {{ docs.version }}</strong>, aktuální stabilní
        vydání<template v-if="docs.plugins.tag">, s pluginy kroků {{ docs.plugins.tag }}</template>.
      </span>
      <span v-else>
        Documentation for <strong>Hegemony {{ docs.version }}</strong>, the current stable
        release<template v-if="docs.plugins.tag"
          >, with step plugins {{ docs.plugins.tag }}</template
        >.
      </span>
    </template>
    <template v-else>
      <span v-if="czech">
        <strong>Vývojové sestavení</strong> z <code>{{ docs.platform.ref }}</code>, s pluginy kroků
        <code>{{ docs.plugins.tag ?? docs.plugins.ref }}</code>: může popisovat změny, které ještě
        nejsou ve vydání.
      </span>
      <span v-else>
        <strong>Development build</strong> from <code>{{ docs.platform.ref }}</code>, with step
        plugins <code>{{ docs.plugins.tag ?? docs.plugins.ref }}</code>: it can describe changes
        that are not in a release yet.
      </span>
    </template>
    <a :href="releasesLink">{{
      czech ? "Vydání a kompatibilita" : "Releases and compatibility"
    }}</a>
  </aside>
</template>
