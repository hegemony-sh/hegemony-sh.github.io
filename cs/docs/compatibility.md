---
description: S jakými vydáními pluginů, verzemi balíčků a SDK bylo aktuální stabilní vydání Hegemony sestavené a otestované.
---

# Kompatibilita

Tento přehled vzniká při sestavení webu z manifestu `hegemony-release.json`,
který připojuje aktuální stabilní vydání platformy, a z `pyproject.toml`
platformy u stejného tagu. Nic v něm se neudržuje ručně.

Jak ho číst:

- **Otestovaná verze**: verze každého balíčku ve vydání pluginů, které vydání
  platformy připíná. Vydání platformy bylo sestavené a otestované právě
  s nimi. Verze vydání repozitáře pluginů a verze balíčků v něm se mohou
  lišit: každý balíček nese verzi vydání, které ho naposledy změnilo, a SDK
  kroků má vlastní verzi.
- **V obrazech**: nainstalovaný v obrazech kontejnerů platformy, protože ho platforma
  vyžaduje, nebo na něm závisí balíček, který vyžaduje.
- **Volitelný**: vydaný ve stejném připnutém vydání, ale ne v obrazech;
  nainstalujete ho sami (demo instaluje všechny). Je to verze otestovaná
  s tímto vydáním platformy.
- **Rozsah deklarovaný platformou**: verze, které připouštějí vlastní
  požadavky platformy. Verze uvnitř rozsahu, ale jiná než otestovaná, je
  požadavkem povolená, ne otestovaná.
- **K dispozici samostatně**: vydání pluginů novější než připnuté. Je vydané
  a použitelné s pozdějším vydáním platformy, ale s tímto **není
  otestované**. Nepředpokládejte, že nejnovější vydání pluginů funguje
  s každým vydáním platformy.

<CompatibilityMatrix />

## Odkud údaje pocházejí

Odkazované stránky jsou anglicky.

- Platforma připíná jedno vydání každého repozitáře pluginů v
  [`.github/plugin-pins.json`](https://github.com/hegemony-sh/hegemony/blob/main/.github/plugin-pins.json);
  její kontrola vydání odmítne připnutí, které není vydaným tagem, a zapíše
  manifest, ze kterého tato stránka čte. Viz
  [release process](/docs/platform/development/release-process#release-train-plugins--host--demo).
- Které změny jsou v rámci hlavní verze kompatibilní, popisuje
  [Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy);
  kontrakty pluginů jsou v [Compatibility Rules](/docs/platform/development/compatibility).
- Odpovídající vydání dema a inventáře dema jsou na
  [stránce vydání](/cs/docs/releases).
