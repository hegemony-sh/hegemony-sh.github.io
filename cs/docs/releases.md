---
description: Aktuální stabilní vydání Hegemony, předběžná vydání, odpovídající demo a zásady aktualizací a bezpečnostní podpory.
---

# Vydání

Hegemony používá [sémantické verzování](https://semver.org/lang/cs/). Všechny
verze na této stránce se načítají z vydání platformy na GitHubu při sestavení
webu, takže se změní s novým vydáním bez úpravy této stránky.

<ReleaseChannels />

## Které vydání použít

- **Stabilní vydání** jsou ta, která se instalují. Instalátor, dokumentace na
  tomto webu i [přehled kompatibility](/cs/docs/compatibility) vždy sledují
  nejnovější stabilní vydání.
- **Předběžná vydání** (kandidáti na vydání, `X.Y.Z-rc.N`) slouží k testování
  před stabilním vydáním. Nic je neinstaluje, dokud je sami neuvedete.
- Každé vydání popisuje své změny v poznámkách k vydání na
  [GitHubu](https://github.com/hegemony-sh/hegemony/releases) a celá historie
  je v [changelogu](https://github.com/hegemony-sh/hegemony/blob/main/CHANGELOG.md)
  (anglicky).

## Aktualizace

V rámci jedné hlavní verze probíhá aktualizace na místě včetně migrací
databáze, i když vydání mezi tím přeskočíte. Při přechodu na další hlavní
verzi nejprve aktualizujte na nejnovější vydání své současné hlavní verze
a teprve potom na další. Co zůstává kompatibilní a s jakým předstihem se
ohlašuje ukončení podpory, říká
[Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy)
(anglicky). Přečtěte si poznámky ke všem vydáním, přes která aktualizujete.
Postup popisuje [Upgrading Hegemony](/docs/platform/operations/upgrading)
(anglicky).

Demo aktualizujete opětovným spuštěním jeho instalátoru.

## Bezpečnostní podpora

Které verze dostávají bezpečnostní opravy a jak dlouho, určuje
[bezpečnostní politika](https://github.com/hegemony-sh/hegemony/blob/main/SECURITY.md#supported-versions)
platformy (anglicky). Je jediným zdrojem této informace; tento web k ní žádný
závazek nepřidává. Zranitelnost nahlaste neveřejně podle jejího popisu, nikdy
ve veřejném issue.
