<!--
SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!--
  Plays a terminal recording of the demo installation under the install
  command on the home page (index.md, cs/index.md).

  The recording is not in this repository: the deploy workflow downloads the
  newest `install-cast` artifact of hegemony-demo's E2E workflow, which
  records the published installer in a passing run, and serves it at
  /install.cast. Without it (local dev, pull request builds, or an expired
  artifact) nothing renders. The player loads only in the browser and only
  once the recording is there, so the page costs nothing without it.
-->

<script setup lang="ts">
import type { Player } from "asciinema-player";
import { useRoute, withBase } from "vitepress";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const route = useRoute();
const host = ref<HTMLElement | null>(null);
const ready = ref(false);
let player: Player | undefined;

const czech = computed(() => route.path.startsWith("/cs/"));
const label = computed(() =>
  czech.value ? "Záznam instalace dema v terminálu" : "Terminal recording of the demo install",
);
const caption = computed(() =>
  czech.value
    ? "Skutečná instalace z kontroly vydání dema. Dlouhé čekání je zkrácené."
    : "A real install, recorded by the demo's release check. Long waits are cut short.",
);

onMounted(async () => {
  let text: string;
  try {
    const response = await fetch(withBase("/install.cast"), { cache: "no-cache" });
    if (!response.ok) return;
    text = await response.text();
    // An asciicast starts with its JSON header; anything else (an HTML
    // fallback page, say) is not a recording.
    if (!text.startsWith("{")) return;
  } catch {
    return;
  }
  const [{ create }] = await Promise.all([
    import("asciinema-player"),
    import("asciinema-player/dist/bundle/asciinema-player.css"),
  ]);
  if (!host.value) return;
  player = create({ data: text }, host.value, {
    fit: "width",
    idleTimeLimit: 2,
    speed: 2,
    poster: "npt:0:3",
  });
  ready.value = true;
});

onBeforeUnmount(() => player?.dispose());
</script>

<template>
  <figure v-show="ready" class="install-recording" :aria-label="label">
    <div ref="host" />
    <figcaption>{{ caption }}</figcaption>
  </figure>
</template>
