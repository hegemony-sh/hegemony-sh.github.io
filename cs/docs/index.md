# Dokumentace

Hegemony je platforma proof-of-execution pro deterministická,
dlouhotrvající infrastrukturní workflow postavená na
[Temporal](https://temporal.io/) a deklarativním Flow Enginu.

::: info Open source a sponzorovaný vývoj
Hegemony je open source projekt pod licencí `AGPL-3.0-or-later`. Průběžný vývoj
finančně podporuje [Rexonix s.r.o.](https://rexonix.cz/)
:::

<script setup>
// Build-time flags injected by .vitepress/config.ts (vite define): the
// platform documentation, the API reference, and the plugin documentation
// exist only in builds where the sync scripts ran first, so the links below
// render only when their targets do.
const platformDocsSynced = __PLATFORM_DOCS_SYNCED__;
const apiReferenceSynced = __API_REFERENCE_SYNCED__;
const pluginDocsSynced = __PLUGIN_DOCS_SYNCED__;
</script>

<div v-if="platformDocsSynced || apiReferenceSynced || pluginDocsSynced">

::: tip Kam dál (dokumentace je v angličtině)
Kompletní dokumentace platformy se publikuje **pouze anglicky**.
<span v-if="platformDocsSynced">[Dokumentace platformy](/docs/platform/) pokrývá průvodce, funkce,
referenční příručky i architekturu.</span>
<span v-if="apiReferenceSynced">[API reference](/api/){target="_self"} zobrazuje OpenAPI kontrakt
platformy.</span>
<span v-if="pluginDocsSynced">[Dokumentace pluginů](/docs/plugins/) obsahuje stránky jednotlivých
handlerů přímo z repozitáře pluginů.</span>
:::

</div>

## Začněte zde

- **[Vyberte si cestu](/cs/docs/getting-started)**: demo, vývojové prostředí,
  vlastní zkušební instalace nebo produkční nasazení, a kde je popsaný každý
  další krok: inventář, tajemství, první flow, aktualizace, zálohy, odstranění
  a podpora.
- **[Vydání](/cs/docs/releases)**: aktuální stabilní vydání, předběžná vydání
  a odpovídající demo.
- **[Kompatibilita](/cs/docs/compatibility)**: vydání pluginů a verze balíčků,
  se kterými bylo každé stabilní vydání sestavené a otestované.

## Rychlý start

Nejrychlejší způsob, jak si Hegemony vyzkoušet, je lokální demo. Jediný příkaz
spustí platformu na vašem počítači vedle malé laboratoře se simulovanými
routery a servery. Příkaz, požadavky i předběžnou kontrolu najdete v části
[Vyzkoušejte demo](/cs/#try-the-demo) na úvodní stránce.

Webové rozhraní pak běží na `http://localhost:8080`. Přihlaste se jako `noc`
heslem, které vypíše instalátor.

## Další zdroje

<div v-if="platformDocsSynced">

- [Architektura a návrh systému (anglicky)](/docs/platform/architecture/overview)
- [Production Hardening (anglicky)](/docs/platform/deployment/production-hardening)

</div>

- [Repozitář Hegemony na GitHubu](https://github.com/hegemony-sh/hegemony)
