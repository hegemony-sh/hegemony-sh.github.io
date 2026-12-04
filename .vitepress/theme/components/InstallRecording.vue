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

// Long waits are cut to this many seconds, on the player's timeline too.
const IDLE_TIME_LIMIT = 2;
// The cover before playback: the plan with its "Go ahead?" question, the
// moment that shows what the installer will do. It comes at a different time
// in every recording, so find it; without it, a moment into the typing.
const POSTER_TEXT = "Go ahead?";
const FALLBACK_POSTER = "npt:0:3";

/** The player-timeline moment the recording first prints POSTER_TEXT. */
function posterFor(cast: string): string {
  let at = 0;
  let previous = 0;
  for (const line of cast.split("\n").slice(1)) {
    let event: unknown;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (!Array.isArray(event) || typeof event[0] !== "number") continue;
    const [time, type, data] = event as [number, string, string];
    at += Math.min(time - previous, IDLE_TIME_LIMIT);
    previous = time;
    if (type === "o" && data.includes(POSTER_TEXT)) return `npt:${(at + 0.05).toFixed(2)}`;
  }
  return FALLBACK_POSTER;
}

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
    idleTimeLimit: IDLE_TIME_LIMIT,
    speed: 2,
    poster: posterFor(text),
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
