<!--
SPDX-FileCopyrightText: 2025-2026 Rexonix s.r.o.
SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { useSidebar } from "vitepress/theme";

// The default theme hides its footer on every page with a sidebar, so the
// imprint and privacy links in the footer never show there. Those pages get
// the links below the content instead; pages without a sidebar keep them in
// the footer and render nothing here.
const { lang } = useData();
const { hasSidebar } = useSidebar();

const links = computed(() =>
  lang.value === "cs-CZ"
    ? [
        { text: "Provozovatel webu", link: "/cs/imprint" },
        { text: "Ochrana osobních údajů", link: "/cs/privacy" },
      ]
    : [
        { text: "Imprint", link: "/imprint" },
        { text: "Privacy", link: "/privacy" },
      ],
);
</script>

<template>
  <nav
    v-if="hasSidebar"
    class="legal-links"
    :aria-label="lang === 'cs-CZ' ? 'Právní informace' : 'Legal'"
  >
    <template v-for="(item, index) in links" :key="item.link">
      <span v-if="index > 0" aria-hidden="true">·</span>
      <a :href="item.link">{{ item.text }}</a>
    </template>
  </nav>
</template>

<style scoped>
.legal-links {
  display: flex;
  gap: 8px;
  margin-top: 48px;
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.legal-links a {
  color: inherit;
  text-decoration-line: underline;
  text-underline-offset: 2px;
}

.legal-links a:hover {
  color: var(--vp-c-text-1);
}
</style>
