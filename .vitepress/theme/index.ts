import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { h } from "vue";
import CompatibilityMatrix from "./components/CompatibilityMatrix.vue";
import DocsVersionBanner from "./components/DocsVersionBanner.vue";
import FeatureCard from "./components/FeatureCard.vue";
import ImageLightbox from "./components/ImageLightbox.vue";
import InstallRecording from "./components/InstallRecording.vue";
import LegalLinks from "./components/LegalLinks.vue";
import LocalizedNotFound from "./components/LocalizedNotFound.vue";
import PreferredLanguageBanner from "./components/PreferredLanguageBanner.vue";
import ReleaseChannels from "./components/ReleaseChannels.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // Used by the features pages (features.md, cs/features.md).
    app.component("FeatureCard", FeatureCard);
    // The demo install recording under the install command (index.md, cs/index.md).
    app.component("InstallRecording", InstallRecording);
    // Generated release data (docs/releases.md, docs/compatibility.md and
    // their Czech pages).
    app.component("ReleaseChannels", ReleaseChannels);
    app.component("CompatibilityMatrix", CompatibilityMatrix);
  },
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      "layout-bottom": () => [h(PreferredLanguageBanner), h(ImageLightbox)],
      // Which release a documentation page documents.
      "doc-before": () => h(DocsVersionBanner),
      // Sidebar pages hide the footer; LegalLinks puts its links back.
      "doc-after": () => h(LegalLinks),
      // Czech URLs into the English-only sections (platform/plugin docs,
      // API reference) explain themselves instead of a bare 404.
      "not-found": () => h(LocalizedNotFound),
    });
  },
} satisfies Theme;
