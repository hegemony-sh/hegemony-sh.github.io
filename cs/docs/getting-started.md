---
description: Kde s Hegemony začít - demo, vlastní zkušební instalace, produkční nasazení - a kde je popsaný každý další krok.
---

# Vyberte si cestu

Hegemony lze provozovat několika způsoby. Nejsou zaměnitelné, proto si
vyberte ten, který odpovídá tomu, co chcete dělat.

| Chcete                                                   | Použijte                                                         | Je to pro skutečný provoz?                         |
| -------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| Vidět, co Hegemony umí, na vlastním počítači             | [Demo](#vyzkousejte-demo)                                        | Ne. Fiktivní síť, jedno sdílené heslo, jen lokálně |
| Měnit kód samotného Hegemony                             | [Vývojové prostředí](#vyvoj-hegemony)                            | Ne. Všude vývojová výchozí nastavení               |
| Vyzkoušet Hegemony na vlastních laboratorních zařízeních | [Vlastní zkušební instalace](#zkouska-na-vlastni-infrastrukture) | Laboratoř nebo pilot, ne produkce                  |
| Provozovat Hegemony pro svůj tým                         | [Produkční nasazení](#priprava-produkcniho-nasazeni)             | Ano, po dokončení příručky pro zabezpečení         |

Vyspělost Hegemony popisuje
[README platformy](https://github.com/hegemony-sh/hegemony#status) (anglicky):
platforma je ověřená v laboratoři, v produkci zatím ne. Nejprve ji
vyzkoušejte v laboratoři.

## Vyzkoušejte demo {#vyzkousejte-demo}

Jediný příkaz nainstaluje platformu vedle malé simulované laboratoře a pěti
průvodců. Požadavky, předběžnou kontrolu i příkaz najdete na
[úvodní stránce](/cs/#try-the-demo); průvodce, příkazy pro správu a řešení
potíží jsou v repozitáři
[hegemony-sh/hegemony-demo](https://github.com/hegemony-sh/hegemony-demo)
(anglicky).

Demo je ukázka, ne nasazení: jeho přihlašovací údaje jsou veřejně známé
a jeho zařízení fiktivní. Nikdy ho nevystavujte do sítě, kterou
nekontrolujete.

- **Aktualizace dema**: spusťte instalátor znovu; převede adresář na nejnovější
  stabilní vydání dema.
- **Odstranění dema**: `./demo uninstall` v adresáři dema smaže jeho
  kontejnery, data, obrazy i nainstalované soubory (předtím se zeptá).

## Vývoj Hegemony {#vyvoj-hegemony}

Pro změny platformy nebo pluginu postupujte podle
[CONTRIBUTING.md](https://github.com/hegemony-sh/hegemony/blob/main/CONTRIBUTING.md)
platformy (anglicky): nastaví vývojový stack (`task compose:dev:up`) vedle
repozitářů pluginů. Jak vyzkoušet změnu platformy uvnitř dema, popisuje
[Demo Environment](/docs/platform/demo#try-a-platform-change-in-the-demo)
(anglicky).

## Zkouška na vlastní infrastruktuře {#zkouska-na-vlastni-infrastrukture}

Instalátor jedním příkazem pro čistou zkušební instanci zatím neexistuje:
instalátor vždy nainstaluje demo s laboratoří a ukázkovými daty. Pro zkoušku
Hegemony na vlastních laboratorních zařízeních spusťte vlastní Compose stack
platformy ze [stabilního vydání](/cs/docs/releases) a projděte tyto kroky
(odkazované stránky jsou anglicky):

1. **Spusťte platformu** podle příručky
   [Self-Hosted Evaluation](/docs/platform/deployment/evaluation): co potřebuje
   hostitel, která nastavení vyplnit a jak se poprvé přihlásit. Před prvním
   spuštěním si v příručce Production Hardening přečtěte část o
   [přihlašovacích údajích](/docs/platform/deployment/production-hardening#credentials).
2. **Zkontrolujte verze**, které provozujete, podle
   [přehledu kompatibility](/cs/docs/compatibility): obrazy a balíčky pluginů
   jednoho vydání platformy jsou otestované společně.
3. **Připojte zdroj inventáře**: přidejte zařízení ručně
   ([Devices](/docs/platform/guides/devices)) nebo připojte NetBox či
   repozitář Git ([Inventory Providers](/docs/platform/guides/inventory-providers)).
4. **Nastavte úložiště tajemství**: přibalený OpenBao, HashiCorp Vault nebo
   jiné podporované úložiště
   ([Secrets Management](/docs/platform/features/secrets)).
5. **Spusťte první workflow jen pro čtení**: sestavte flow, které ze zařízení
   jen sbírá výstup, například `show version`
   ([Building Flows](/docs/platform/guides/flows),
   [Running Flows](/docs/platform/guides/runs)). Změny na zařízeních nechte na
   později, za [schválením](/docs/platform/guides/approvals).

## Příprava produkčního nasazení {#priprava-produkcniho-nasazeni}

Odkazované stránky jsou anglicky.

- **Zabezpečení**: [Production Hardening](/docs/platform/deployment/production-hardening)
  včetně kontrolního seznamu a
  [Threat Model](/docs/platform/architecture/threat-model).
- **Meze použití**: [Intended Use and Limitations](/docs/platform/operations/intended-use).
- **Plánování aktualizací**: v rámci jedné hlavní verze probíhá aktualizace na
  místě včetně migrací. Postup a co zkontrolovat u jednotlivých verzí popisuje
  [Upgrading Hegemony](/docs/platform/operations/upgrading), co zůstává
  kompatibilní, říká
  [Compatibility and Deprecation Policy](/docs/platform/operations/compatibility-policy).
  Přečtěte si i poznámky k vydání na
  [stránce vydání](/cs/docs/releases). Temporal má vlastní postup:
  [Upgrading Temporal](/docs/platform/operations/temporal-upgrade).
- **Zálohy**: platforma ukládá svůj stav v PostgreSQL, v úložišti objektů
  a v úložišti tajemství. Co zálohovat a v jakém pořadí data obnovit, uvádí
  [Backup and Restore](/docs/platform/operations/backup-and-restore); postup
  přizpůsobte svému stacku. Konfiguraci platformy lze také podle plánu
  exportovat do Gitu
  ([Configuration Exchange](/docs/platform/guides/configuration-exchange)).
- **Odstranění**: nejprve zneplatněte API tokeny a přihlašovací údaje
  k zařízením a k úložištím tajemství, které instance používala
  ([Taking an instance out of service](/docs/platform/operations/intended-use#taking-an-instance-out-of-service)).
  Zastavení stacku Compose ponechá jeho svazky; odstranění svazků smaže
  všechna data. Kroky popisuje
  [Removing Hegemony](/docs/platform/operations/removal).

## Pomoc

- **Komunitní podpora** je bez záruky, přes GitHub Discussions a issues: viz
  [SUPPORT.md](https://github.com/hegemony-sh/hegemony/blob/main/SUPPORT.md).
- **Bezpečnostní problémy** se hlásí neveřejně: viz
  [SECURITY.md](https://github.com/hegemony-sh/hegemony/blob/main/SECURITY.md).
- **Komerční podpora**: Hegemony vyvíjí
  [Rexonix s.r.o.](https://rexonix.cz/). Na komerční podporu se zeptejte na
  [contact@hegemony.sh](mailto:contact@hegemony.sh).
