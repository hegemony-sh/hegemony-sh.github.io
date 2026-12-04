// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// asciinema-player ships no type declarations; this covers the part the
// InstallRecording component uses.
declare module "asciinema-player" {
  export interface PlayerOptions {
    fit?: "width" | "height" | "both" | "none" | false;
    idleTimeLimit?: number;
    speed?: number;
    poster?: string;
    controls?: boolean | "auto";
    theme?: string;
  }
  export interface Player {
    dispose(): void;
  }
  export function create(
    source: string | { data: string },
    element: HTMLElement,
    options?: PlayerOptions,
  ): Player;
}

declare module "asciinema-player/dist/bundle/asciinema-player.css";
