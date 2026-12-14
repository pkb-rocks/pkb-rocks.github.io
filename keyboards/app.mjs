import { axes, features, extras, profiles, status, counts, rank } from './atlas.mjs';

const DATA_DATE = '2026-12-14';
const STORAGE_KEY = 'pkb-keyboard-atlas-v2';
const PAGE_SIZE = 16;
const CORE_FILTERS = ['o', 'h', 's', 'n'];
const EXTRA_KEYS = [...extras];
const DEFAULT_SELECTED_IDS = ['plektra', 'heliboard', 'gboard'];
const BIG_THREE_IDS = ['plektra', 'gboard', 'swiftkey', 'samsung-keyboard'];
const KIND_ORDER = ['F-Droid', 'GitHub', 'Hersteller', 'Kandidat'];
const TYPE_ORDER = ['general', 'special', 'script', 'voice'];

const LINK_LABELS = {
  de: {
    'Funktionen': 'Funktionen',
    'Mehrsprachigkeit': 'Mehrsprachigkeit',
    'Datenschutz': 'Datenschutz',
    'F-Droid-Einreichung': 'F-Droid-Einreichung',
    'Buildprüfung': 'Buildprüfung',
    'Code': 'Quellcode',
    'Settings': 'Einstellungen',
    'XML · 1': 'Korrektur', 'XML · 2': 'Design', 'XML': 'Einstellungen', 'Layouts': 'Belegungen',
    'Google Play': 'Google Play',
    'Einstellungen': 'Einstellungen',
    'Wortvorschläge': 'Wortvorschläge',
    'Hardwareleiste': 'Hardwareleiste',
    'Layout': 'Layout',
    'Sprachwechsel': 'Sprachwechsel',
    'Einrichtung': 'Einrichtung',
    'Werkzeugleiste': 'Werkzeugleiste',
    'Tastatureinstellungen': 'Tastatureinstellungen',
    'Vorhersage': 'Vorhersage',
    'Tablet': 'Tablet',
    'Tipphilfen': 'Tipphilfen',
    'F-Droid': 'F-Droid',
    'Hardware': 'Hardware',
    'Leiste': 'Leiste',
    'Korrektur': 'Korrektur',
    'GitHub': 'GitHub'
  },
  en: {
    'Funktionen': 'Features',
    'Mehrsprachigkeit': 'Multilingual catalog',
    'Datenschutz': 'Privacy',
    'F-Droid-Einreichung': 'F-Droid submission',
    'Buildprüfung': 'Build check',
    'Code': 'Source code',
    'Settings': 'Settings',
    'XML · 1': 'Correction', 'XML · 2': 'Appearance', 'XML': 'Settings', 'Layouts': 'Layouts',
    'Google Play': 'Google Play',
    'Einstellungen': 'Settings',
    'Wortvorschläge': 'Word suggestions',
    'Hardwareleiste': 'Hardware toolbar',
    'Layout': 'Layout',
    'Sprachwechsel': 'Language switching',
    'Einrichtung': 'Setup',
    'Werkzeugleiste': 'Toolbar',
    'Tastatureinstellungen': 'Keyboard settings',
    'Vorhersage': 'Predictions',
    'Tablet': 'Tablet',
    'Tipphilfen': 'Typing tips',
    'F-Droid': 'F-Droid',
    'Hardware': 'Hardware',
    'Leiste': 'Toolbar',
    'Korrektur': 'Text correction',
    'GitHub': 'GitHub'
  }
};

const I18N = {
  en: {
    pageTitle: 'Android Keyboard Atlas · pkb.rocks',
    skipToContent: 'Skip to main content',
    brandTitle: 'Android Keyboard Atlas',
    navLabel: 'Primary views',
    langLabel: 'Language',
    themeLabel: 'Colour theme',
    themeOptions: { auto: 'System', light: 'Light', dark: 'Dark' },
    tabs: { ranking: 'Ranking', compare: 'Compare', method: 'Methodology' },
    weightsBtn: 'Weights',
    exportCsv: 'CSV',
    disclosureText: "ⓘ Maintained by Plektra · documented features only (?=0) ·",
    disclosureTooltip: "The Plektra team maintains this comparison and includes its own keyboard. Missing evidence earns zero points. Typing performance has not been tested.",
    disclosureLink: 'Methodology →',
    filterBtn: 'Filters',
    popoverCoreLabel: 'Core filters',
    evidenceCols: { rank: 'Rank', score: 'Score', doc: 'Doc', unk: '?', extra: 'Extra' },
    weightsHeading: 'Adjust category weights',
    weightsHint: "Set a weight to 0 to ignore that category. Only the ranking changes. The chart always shows the original counts.",
    equalWeights: 'Equal weights',
    presetsLabel: 'Weight presets',
    presets: ['Balanced', 'Multilingual', 'Physical keys', 'Touch & swipe', 'Data sovereignty'],
    presetCustom: 'Custom',
    loading: 'Loading keyboard dataset...',
    loadError: "Could not load the keyboard list. Reload the page to try again.",
    searchPlaceholder: 'Search name, note, licence, version...',
    searchAria: 'Search keyboards',
    clearSearch: 'Clear search',
    presetSelectLabel: 'Weight preset',
    kindSelectLabel: 'Source kind',
    typeSelectLabel: 'Keyboard type',
    allKinds: 'All sources',
    allTypes: 'All keyboard types',
    kinds: {
      'F-Droid': 'F-Droid',
      'GitHub': 'GitHub',
      'Hersteller': 'Proprietary',
      'Kandidat': 'F-Droid candidate'
    },
    types: {
      general: 'General',
      special: 'Special layout',
      script: 'Script & language',
      voice: 'Voice'
    },
    extraToggleLabel: 'Extra features',
    extraFilterLabel: 'Unscored',
    coreFilterNames: {
      o: 'Open source',
      h: 'Hardware',
      s: 'Mixed languages',
      n: 'No INTERNET'
    },
    extraFilterShort: {
      e: 'Emoji',
      f: 'One-handed / split',
      d: 'On-device dictation',
      i: 'Transliteration',
      j: 'Terminal keys',
      q: 'Personal dictionary'
    },
    resetFilters: 'Reset',
    countAll: n => `${n} keyboards`,
    countFiltered: (shown, total) => `${shown} of ${total} keyboards`,
    rankScopeNote: total => `Ranked across all ${total}`,
    rankLegendDoc: 'Weighted score (/100)',
    rankLegendUnk: 'Unknown (? = 0 pts)',
    cols: { rank: 'Rank', keyboard: 'Keyboard', coverage: 'Score & evidence', score: '/ 100', compare: 'Cmp' },
    docShort: (y, unk) => `${y}/18 documented · ${unk} unknown`,
    docOnly: y => `${y}/18 documented`,
    unkPill: unk => `? ${unk} unknown`,
    unkNone: '0 unknown',
    extraBadge: n => `+${n} extra`,
    emptyResults: 'No keyboards match your active search and filters.',
    pageRange: (start, end, total) => total ? `${start}-${end} of ${total}` : '0 results',
    pageOf: (cur, total) => `Page ${cur} / ${total}`,
    prevPage: 'Previous page',
    nextPage: 'Next page',
    radarHeading: 'Feature profile',
    radarAria: 'Radar chart of documented scored features on a scale from 0 to 3 per axis',
    selectedOfMax: n => `${n} / 4`,
    evidenceLine: (rankNum, scoreVal, y, unk, exCount) => `#${rankNum} · ${scoreVal}/100 · ${y}/18 documented · ${unk} ? · ${exCount} extra`,
    asideNote: "Each axis shows how many of three criteria are documented. Weights affect the ranking only.",
    openCompare: 'Open side-by-side comparison →',
    compareSelectPrompt: '+ Add keyboard to compare',
    compareSelectAria: 'Add keyboard to comparison',
    presetBigThree: 'Plektra + Big Three',
    presetTopFour: 'Top 4 ranked',
    matrixHeading: 'All 24 attributes side by side',
    matrixFeatureCol: 'Criterion / Attribute',
    matrixRankRow: total => `Global rank (of ${total})`,
    matrixScoreRow: 'Weighted score (/ 100)',
    matrixDocRow: 'Documented scored criteria',
    matrixUnkRow: 'Missing evidence (unknown)',
    matrixAxisWeight: w => `Weight ${w}/10`,
    matrixExtraGroup: 'Extra features (unscored, no effect on rank)',
    matrixContextGroup: 'Context & package metadata (no effect on rank)',
    metaLabels: {
      kind: 'Source kind',
      type: 'Keyboard type',
      ver: 'Version / platform',
      lic: 'Licence',
      flags: 'F-Droid Anti-Features',
      size: 'APK size'
    },
    statusShort: { yes: 'Yes', no: 'No', unknown: 'Unknown' },
    statusLong: { yes: 'Documented', no: 'Excluded', unknown: 'Unknown (no evidence found)' },
    statusAria: { yes: 'Documented', no: 'Excluded', unknown: 'Unknown' },
    legendYes: 'Documented',
    legendNo: 'Excluded',
    legendUnk: 'Unknown (0 pts)',
    unknownValue: 'Unknown',
    noneValue: 'None',
    naNonFdroid: 'Not applicable (non-F-Droid)',
    proprietaryLic: 'Proprietary',
    candidateDisclosure: "We develop Plektra. Version 26.12 is pending F-Droid inclusion.",
    detailClose: 'Close details',
    detailEvidenceSummary: (y, n, unk, ex) => `${y} documented · ${n} excluded · ${unk} unknown (of 18 scored) · ${ex} of 6 extra features documented`,
    detailUnknownCaveat: "Unknown means we could not confirm the feature. An app may still support it.",
    detailScoredHeading: '18 scored criteria (6 axes)',
    detailExtrasHeading: '6 extra features (unscored)',
    detailSourcesHeading: 'Sources & references',
    detailAddCompare: 'Add to comparison',
    detailRemoveCompare: 'Remove from comparison',
    detailViewCompare: 'Open in Compare →',
    addCompareAria: name => `Add ${name} to comparison`,
    removeCompareAria: name => `Remove ${name} from comparison`,
    inspectAria: name => `Inspect details for ${name}`,
    toastMinSelected: 'At least one keyboard must stay in the comparison.',
    toastMaxSelected: 'Maximum 4 keyboards selected. Remove one first.',
    toastMinWeight: 'At least one category weight must remain above 0.',
    toastCsvExported: count => `Exported ${count} keyboards to CSV.`,
    toastDefaultsRestored: 'Default view and settings restored.',
    footerHome: 'pkb.rocks',
    footerLegal: 'Legal Notice (Impressum) ↗',
    footerUpdated: `Updated ${DATA_DATE}`,
    footerScope: "58 F-Droid packages · 6 GitHub projects · 3 proprietary keyboards · Plektra 26.12",
    resetDefaults: 'Reset defaults',
    csvFilename: `android-keyboard-atlas-${DATA_DATE}.csv`,
    csvDelimiter: ',',
    csvHeaders: {
      rank: 'Rank',
      name: 'Name',
      score: 'Weighted Score (/100)',
      documented: 'Documented (/18)',
      excluded: 'Excluded (/18)',
      unknown: 'Unknown (/18)',
      kind: 'Source Kind',
      type: 'Keyboard Type',
      ver: 'Version / Platform',
      lic: 'Licence',
      flags: 'F-Droid Anti-Features',
      size: 'APK Size (bytes)',
      weightPrefix: 'Weight: ',
      extraSuffix: ' (Extra, unscored)',
      note: 'Editorial Note',
      sources: 'Source URLs'
    },
    csvStatus: { yes: 'yes', no: 'no', unknown: 'unknown' },
    method: {
      stats: [
        { num: '58', label: 'F-Droid packages', sub: 'Highest versionCode as of 13 Dec 2026' },
        { num: '6', label: 'GitHub projects', sub: 'Public Android keyboard repositories' },
        { num: '3', label: 'Proprietary apps', sub: 'Gboard, SwiftKey, Samsung Keyboard' },
        { num: '1', label: 'Plektra submission', sub: 'Plektra 26.12 (published by pkb.rocks)' }
      ],
      coiTitle: 'Affiliation & conflict of interest',
      coiBody: "We develop Plektra and maintain this comparison. We know our own app in more detail, which may favour it in the ranking. Our entry has evidence for all 18 criteria. Other apps may have capabilities we have not documented. Use the source links to check features you care about.",
      scopeTitle: 'Dataset scope (68 Android keyboards, updated 2026-12-14)',
      scopeBody1: "The 58 F-Droid entries use the highest APK version code available in the main index on 13 December 2026. We also included six projects from GitHub, Gboard, SwiftKey, Samsung Keyboard and the Plektra 26.12 build submitted to F-Droid.",
      scopeBody2: "The selection covers 26 general keyboards, 15 specialised layouts, 20 language or script specialists and 7 voice keyboards. We classified features using public documentation, app listings, source code and package metadata.",
      scoringTitle: '18 scored criteria across 6 axes, plus 6 unscored extra features',
      scoringBody1: "Each axis counts three criteria. You can set a weight between 0 and 10 for each axis. The six additional filters, such as on-device dictation or split layouts, have no effect on scores.",
      scoringFormula: "Score = 100 × weighted average of the six axis counts ÷ 3",
      scoringBody2: 'Global ranks are always calculated across all 68 keyboards before any search query or filter is applied. Equal rounded scores share the same rank.',
      limitsTitle: 'Missing evidence, unknown states & limitations',
      limitsBullets: [
        "Each documented criterion earns one point. Excluded and unknown criteria earn zero. This can put sparsely documented keyboards at a disadvantage.",
        "Unknown means the available evidence was insufficient. An excluded feature is explicitly absent in the version reviewed.",
        "Optional features count even when they require an add-on, external speech provider or proprietary library.",
        "We did not measure speed, correction quality, speech accuracy, latency, battery use or popularity. Specialist keyboards can score lower despite excelling at their intended task.",
        "The INTERNET filter covers the keyboard package. External services can have their own network access.",
      ],
      privacyTitle: 'Local-only execution & exports',
      privacyBody: "Your browser calculates rankings and generates CSV files locally. You can reset the saved language, theme, weights and keyboard selection. The atlas uses no third-party scripts, external fonts or analytics.",
    }
  },
  de: {
    pageTitle: 'Android-Tastenatlas · pkb.rocks',
    skipToContent: 'Zum Hauptinhalt springen',
    brandTitle: 'Android-Tastenatlas',
    navLabel: 'Hauptansichten',
    langLabel: 'Sprache',
    themeLabel: 'Farbschema',
    themeOptions: { auto: 'System', light: 'Hell', dark: 'Dunkel' },
    tabs: { ranking: 'Ranking', compare: 'Direktvergleich', method: 'Methodik' },
    weightsBtn: 'Gewichtung',
    exportCsv: 'CSV',
    disclosureText: "ⓘ Redaktion: Plektra-Team · nur belegte Merkmale (?=0) ·",
    disclosureTooltip: "Das Plektra-Team pflegt diesen Vergleich und führt die eigene Tastatur mit auf. Fehlende Belege zählen null Punkte. Die Tippqualität wurde nicht getestet.",
    disclosureLink: 'Methodik →',
    filterBtn: 'Filter',
    popoverCoreLabel: 'Kernfilter',
    evidenceCols: { rank: 'Rang', score: 'Pkt.', doc: 'Belegt', unk: '?', extra: 'Zusatz' },
    weightsHeading: 'Kategorien gewichten',
    weightsHint: "Mit 0 schließt du eine Kategorie aus der Wertung aus. Nur die Rangfolge ändert sich. Das Diagramm zeigt weiterhin die ursprünglichen Werte.",
    equalWeights: 'Gleich gewichten',
    presetsLabel: 'Gewichtungsprofile',
    presets: ['Ausgewogen', 'Mehrsprachig', 'Physische Tasten', 'Touch & Wischen', 'Datensouveränität'],
    presetCustom: 'Individuell',
    loading: 'Tastaturdaten werden geladen...',
    loadError: "Die Tastaturliste konnte nicht geladen werden. Bitte lade die Seite erneut.",
    searchPlaceholder: 'Name, Hinweis, Lizenz, Version suchen...',
    searchAria: 'Tastaturen durchsuchen',
    clearSearch: 'Suche leeren',
    presetSelectLabel: 'Gewichtungsprofil',
    kindSelectLabel: 'Quelltyp',
    typeSelectLabel: 'Tastaturtyp',
    allKinds: 'Alle Quellen',
    allTypes: 'Alle Tastaturtypen',
    kinds: {
      'F-Droid': 'F-Droid',
      'GitHub': 'GitHub',
      'Hersteller': 'Hersteller',
      'Kandidat': 'F-Droid-Kandidat'
    },
    types: {
      general: 'Allgemein',
      special: 'Speziallayout',
      script: 'Schrift & Sprache',
      voice: 'Spracheingabe'
    },
    extraToggleLabel: 'Zusatzmerkmale',
    extraFilterLabel: 'Ohne Wertung',
    coreFilterNames: {
      o: 'Freier Quellcode',
      h: 'Hardware',
      s: 'Sprachmix',
      n: 'Ohne INTERNET'
    },
    extraFilterShort: {
      e: 'Emoji',
      f: 'Einhand / geteilt',
      d: 'Lokales Diktieren',
      i: 'Transliteration',
      j: 'Terminal-Tasten',
      q: 'Wörterbuch'
    },
    resetFilters: 'Zurücksetzen',
    countAll: n => `${n} Tastaturen`,
    countFiltered: (shown, total) => `${shown} von ${total} Tastaturen`,
    rankScopeNote: total => `Rang aus allen ${total}`,
    rankLegendDoc: 'Gewichtete Punkte (/100)',
    rankLegendUnk: 'Offen (? = 0 Pkt.)',
    cols: { rank: 'Rang', keyboard: 'Tastatur', coverage: 'Punkte & Belege', score: '/ 100', compare: 'Vgl.' },
    docShort: (y, unk) => `${y}/18 belegt · ${unk} offen`,
    docOnly: y => `${y}/18 belegt`,
    unkPill: unk => `? ${unk} offen`,
    unkNone: '0 offen',
    extraBadge: n => `+${n} Zusatz`,
    emptyResults: 'Keine Tastaturen passen zur aktuellen Suche und Filterauswahl.',
    pageRange: (start, end, total) => total ? `${start}-${end} von ${total}` : '0 Treffer',
    pageOf: (cur, total) => `Seite ${cur} / ${total}`,
    prevPage: 'Vorherige Seite',
    nextPage: 'Nächste Seite',
    radarHeading: 'Funktionsprofil',
    radarAria: 'Radardiagramm der belegten Kriterien auf einer Skala von 0 bis 3 je Achse',
    selectedOfMax: n => `${n} / 4`,
    evidenceLine: (rankNum, scoreVal, y, unk, exCount) => `#${rankNum} · ${scoreVal}/100 · ${y}/18 belegt · ${unk} ? · ${exCount} Zusatz`,
    asideNote: "Jede Achse zeigt, wie viele von drei Kriterien belegt sind. Die Gewichte beeinflussen nur die Rangfolge.",
    openCompare: 'Direktvergleich öffnen →',
    compareSelectPrompt: '+ Tastatur zum Vergleich hinzufügen',
    compareSelectAria: 'Weitere Tastatur zum Vergleich wählen',
    presetBigThree: 'Plektra + große Drei',
    presetTopFour: 'Top 4 im Ranking',
    matrixHeading: 'Alle 24 Merkmale im Überblick',
    matrixFeatureCol: 'Kriterium / Merkmal',
    matrixRankRow: total => `Gesamtrang (von ${total})`,
    matrixScoreRow: 'Gewichtete Punkte (/ 100)',
    matrixDocRow: 'Belegte Kriterien (bewertet)',
    matrixUnkRow: 'Fehlende Belege (offen)',
    matrixAxisWeight: w => `Gewicht ${w}/10`,
    matrixExtraGroup: 'Zusatzmerkmale (ohne Wertung, kein Einfluss auf den Rang)',
    matrixContextGroup: 'Kontext & Paketdaten (kein Einfluss auf den Rang)',
    metaLabels: {
      kind: 'Quelltyp',
      type: 'Tastaturtyp',
      ver: 'Version / Plattform',
      lic: 'Lizenz',
      flags: 'F-Droid Anti-Features',
      size: 'APK-Größe'
    },
    statusShort: { yes: 'Belegt', no: 'Ausgeschl.', unknown: 'Offen' },
    statusLong: { yes: 'Belegt', no: 'Ausgeschlossen', unknown: 'Offen (kein Beleg gefunden)' },
    statusAria: { yes: 'Belegt', no: 'Ausgeschlossen', unknown: 'Offen' },
    legendYes: 'Belegt',
    legendNo: 'Ausgeschlossen',
    legendUnk: 'Offen (0 Pkt.)',
    unknownValue: 'Unbekannt',
    noneValue: 'Keine',
    naNonFdroid: 'Entfällt (kein F-Droid)',
    proprietaryLic: 'Proprietär',
    candidateDisclosure: "Wir entwickeln Plektra. Die Aufnahme von Version 26.12 in F-Droid steht noch aus.",
    detailClose: 'Details schließen',
    detailEvidenceSummary: (y, n, unk, ex) => `${y} belegt · ${n} ausgeschlossen · ${unk} offen (von 18 bewertet) · ${ex} von 6 Zusatzmerkmalen belegt`,
    detailUnknownCaveat: "Offene Merkmale konnten wir bisher nicht belegen. Die Tastatur kann sie trotzdem unterstützen.",
    detailScoredHeading: '18 bewertete Kriterien (6 Achsen)',
    detailExtrasHeading: '6 Zusatzmerkmale (ohne Wertung)',
    detailSourcesHeading: 'Quellen & Verweise',
    detailAddCompare: 'Zum Vergleich hinzufügen',
    detailRemoveCompare: 'Aus Vergleich entfernen',
    detailViewCompare: 'Im Direktvergleich öffnen →',
    addCompareAria: name => `${name} zum Vergleich hinzufügen`,
    removeCompareAria: name => `${name} aus dem Vergleich entfernen`,
    inspectAria: name => `Details zu ${name} öffnen`,
    toastMinSelected: 'Mindestens eine Tastatur muss im Vergleich bleiben.',
    toastMaxSelected: 'Maximal 4 Tastaturen ausgewählt. Entferne zuerst eine.',
    toastMinWeight: 'Mindestens ein Bereich muss ein Gewicht über 0 behalten.',
    toastCsvExported: count => `${count} Tastaturen als CSV exportiert.`,
    toastDefaultsRestored: 'Startansicht und Einstellungen wiederhergestellt.',
    footerHome: 'pkb.rocks',
    footerLegal: 'Impressum ↗',
    footerUpdated: `Stand ${DATA_DATE}`,
    footerScope: "58 F-Droid-Pakete · 6 GitHub-Projekte · 3 Hersteller-Apps · Plektra 26.12",
    resetDefaults: 'Zurücksetzen',
    csvFilename: `tastenatlas-${DATA_DATE}.csv`,
    csvDelimiter: ';',
    csvHeaders: {
      rank: 'Rang',
      name: 'Name',
      score: 'Gewichtete Punkte (/100)',
      documented: 'Belegt (/18)',
      excluded: 'Ausgeschlossen (/18)',
      unknown: 'Offen (/18)',
      kind: 'Quelltyp',
      type: 'Tastaturtyp',
      ver: 'Version / Plattform',
      lic: 'Lizenz',
      flags: 'F-Droid Anti-Features',
      size: 'APK-Größe (Byte)',
      weightPrefix: 'Gewicht: ',
      extraSuffix: ' (Zusatz, unbewertet)',
      note: 'Hinweis',
      sources: 'Quellen'
    },
    csvStatus: { yes: 'ja', no: 'nein', unknown: 'offen' },
    method: {
      stats: [
        { num: '58', label: 'F-Droid-Pakete', sub: 'Höchster versionCode am 13.12.2026' },
        { num: '6', label: 'GitHub-Projekte', sub: 'Öffentliche Android-Tastatur-Repos' },
        { num: '3', label: 'Hersteller-Apps', sub: 'Gboard, SwiftKey, Samsung Keyboard' },
        { num: '1', label: 'F-Droid-Kandidat', sub: 'Plektra 26.12 (von pkb.rocks)' }
      ],
      coiTitle: 'Zugehörigkeit & Interessenkonflikt',
      coiBody: "Wir entwickeln Plektra und pflegen diesen Vergleich. Unsere eigene App kennen wir besser, was ihren Rang begünstigen kann. Bei Plektra sind alle 18 Kriterien geklärt. Andere Tastaturen können mehr bieten, als wir bisher dokumentiert haben. Über die Quellen kannst du für dich wichtige Merkmale prüfen.",
      scopeTitle: 'Datenbestand (68 Android-Tastaturen, Stand 2026-12-14)',
      scopeBody1: "Für die 58 F-Droid-Pakete gilt der jeweils höchste APK-Versionscode im Hauptindex vom 13. Dezember 2026. Dazu kommen sechs GitHub-Projekte, Gboard, SwiftKey, Samsung Keyboard und die für F-Droid eingereichte Plektra-Version 26.12.",
      scopeBody2: "Die Auswahl umfasst 26 allgemeine Tastaturen, 15 Speziallayouts, 20 Tastaturen für bestimmte Sprachen oder Schriftsysteme und 7 Diktiertastaturen. Die Einstufung beruht auf öffentlichen Anleitungen, App-Beschreibungen, Quellcode und Paketdaten.",
      scoringTitle: '18 bewertete Kriterien auf 6 Achsen plus 6 unbewertete Zusatzmerkmale',
      scoringBody1: "Jede Achse umfasst drei Kriterien. Du kannst jede Achse von 0 bis 10 gewichten. Die sechs Zusatzfilter wie lokales Diktieren oder geteilte Layouts ändern die Punktzahl nicht.",
      scoringFormula: "Punkte = 100 × gewichteter Mittelwert der sechs Achsenwerte ÷ 3",
      scoringBody2: 'Die Rangfolge wird immer zuerst über alle 68 Tastaturen berechnet, bevor Suchbegriffe oder Filter angewendet werden. Gleiche gerundete Punktzahlen teilen sich denselben Rang.',
      limitsTitle: 'Fehlende Belege, offene Zustände & Grenzen',
      limitsBullets: [
        "Jedes belegte Kriterium zählt einen Punkt. Ausgeschlossene und offene Kriterien zählen null Punkte. Dadurch können knapp dokumentierte Tastaturen schlechter abschneiden.",
        "Für offene Merkmale fehlen uns Belege. Ausgeschlossene Merkmale fehlen nachweislich in der betrachteten Version.",
        "Optionale Funktionen zählen auch dann, wenn sie ein Zusatzpaket, einen externen Sprachdienst oder eine proprietäre Bibliothek benötigen.",
        "Wir haben Geschwindigkeit, Korrekturqualität, Spracherkennung, Latenz, Akkuverbrauch und Beliebtheit nicht gemessen. Spezialisten können für ihren Zweck besonders gut geeignet sein und trotzdem wenige Punkte erreichen.",
        "Der Filter für die Internetberechtigung bezieht sich auf das Tastaturpaket. Externe Dienste können selbst auf das Internet zugreifen.",
      ],
      privacyTitle: 'Lokale Verarbeitung & Export',
      privacyBody: "Dein Browser berechnet die Rangfolge und erstellt CSV-Dateien lokal. Du kannst die gespeicherte Sprache, das Farbschema, die Gewichte und die Auswahl zurücksetzen. Der Atlas kommt ohne externe Skripte, Schriften und Analysewerkzeuge aus.",
    }
  }
};

const SERIES_LIGHT = ['#3143b5', '#0a7a68', '#c24719', '#833399'];
const SERIES_DARK = ['#95a5ff', '#5edbc2', '#ff9b6e', '#df94f5'];
const SERIES_DASH = ['', '7 3', '2.5 3', '8 3 2 3'];
const SERIES_SHAPES = ['circle', 'square', 'diamond', 'triangle'];

const $ = id => document.getElementById(id);
const mediaDark = window.matchMedia('(prefers-color-scheme: dark)');

const state = {
  apps: [],
  byId: new Map(),
  lang: 'en',
  theme: 'auto',
  tab: 'ranking',
  weights: [...profiles[0]],
  selectedIds: [...DEFAULT_SELECTED_IDS],
  query: '',
  kindFilter: '',
  typeFilter: '',
  coreFilters: [],
  extraFilters: [],
  page: 0,
  weightsOpen: false,
  filterPopoverOpen: false,
  hoveredId: null,
  loaded: false,
  openDetailId: null
};

let toastTimer = null;
let lastDialogTrigger = null;

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeHref(url) {
  const s = String(url ?? '').trim();
  if (/^https?:\/\//i.test(s)) return s;
  return '#';
}

function t() {
  return I18N[state.lang];
}

function axisLabel(axis) {
  return state.lang === 'de' ? axis[1] : axis[2];
}

function featureLabel(key) {
  const pair = features[key];
  if (!pair) return key;
  return state.lang === 'de' ? pair[0] : pair[1];
}

function appNote(app) {
  return state.lang === 'de' ? app.note : (app.en || app.note);
}

function kindLabel(kind) {
  return t().kinds[kind] || kind;
}

function typeLabel(type) {
  return t().types[type] || type;
}

function licenseLabel(lic) {
  if (!lic) return t().unknownValue;
  if (lic === 'Proprietär' && state.lang === 'en') return t().proprietaryLic;
  return lic;
}

function linkLabel(key) {
  return LINK_LABELS[state.lang][key] || key;
}

function formatApkSize(size) {
  if (!Number.isFinite(size) || size <= 0) return t().unknownValue;
  const mb = size / 1e6;
  const formatted = mb.toLocaleString(state.lang === 'de' ? 'de-DE' : 'en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `${formatted} MB`;
}

function formatFlags(app) {
  if (app.kind !== 'F-Droid' && app.kind !== 'Kandidat') {
    return t().naNonFdroid;
  }
  const clean = String(app.flags || '').trim();
  if (!clean) return t().noneValue;
  return clean.split(';').filter(Boolean).join(', ');
}

function effectiveTheme() {
  if (state.theme === 'light' || state.theme === 'dark') return state.theme;
  return mediaDark.matches ? 'dark' : 'light';
}

function applyTheme() {
  document.documentElement.dataset.theme = effectiveTheme();
  const icon = state.theme === 'dark' ? '☾' : state.theme === 'light' ? '☀' : '◐';
  const label = `${t().themeLabel}: ${t().themeOptions[state.theme]}`;
  const btn = $('themeToggleBtn');
  if (btn) {
    btn.setAttribute('aria-label', label);
    btn.title = label;
    $('themeIcon').textContent = icon;
  }
}

function seriesColor(index) {
  const palette = effectiveTheme() === 'dark' ? SERIES_DARK : SERIES_LIGHT;
  return palette[index % palette.length];
}

function seriesMarkerSvg(index, size = 12) {
  const c = seriesColor(index);
  const shape = SERIES_SHAPES[index % SERIES_SHAPES.length];
  let inner = '';
  if (shape === 'circle') {
    inner = `<circle cx="6" cy="6" r="4.2" fill="${c}"/>`;
  } else if (shape === 'square') {
    inner = `<rect x="2" y="2" width="8" height="8" rx="1.2" fill="${c}"/>`;
  } else if (shape === 'diamond') {
    inner = `<polygon points="6,1.2 10.8,6 6,10.8 1.2,6" fill="${c}"/>`;
  } else {
    inner = `<polygon points="6,1.5 10.8,10.2 1.2,10.2" fill="${c}"/>`;
  }
  return `<svg class="series-marker" width="${size}" height="${size}" viewBox="0 0 12 12" aria-hidden="true">${inner}</svg>`;
}

function statusPillHtml(st, verbose = false) {
  const dict = t();
  const sym = st === 'yes' ? '✓' : st === 'no' ? '×' : '?';
  const label = verbose ? dict.statusLong[st] : dict.statusShort[st];
  const cls = st === 'yes' ? 'status-yes' : st === 'no' ? 'status-no' : 'status-unknown';
  return `<span class="status-pill ${cls}" title="${esc(dict.statusLong[st])}"><span class="status-sym" aria-hidden="true">${sym}</span><span>${esc(label)}</span></span>`;
}

function detectBrowserLang() {
  const prefs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const raw of prefs) {
    const lower = String(raw || '').toLowerCase();
    if (lower.startsWith('de')) return 'de';
    if (lower.startsWith('en')) return 'en';
  }
  return 'en';
}

function readQueryLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    const norm = String(q || '').trim().toLowerCase();
    if (norm === 'de' || norm === 'en') return norm;
  } catch {
    // Ignore malformed query strings.
  }
  return null;
}

function loadSettings() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    saved = null;
  }

  const queryLang = readQueryLang();
  if (queryLang) {
    state.lang = queryLang;
  } else if (saved && (saved.lang === 'de' || saved.lang === 'en')) {
    state.lang = saved.lang;
  } else {
    state.lang = detectBrowserLang();
  }

  if (saved && (saved.theme === 'auto' || saved.theme === 'light' || saved.theme === 'dark')) {
    state.theme = saved.theme;
  }

  if (
    saved &&
    Array.isArray(saved.weights) &&
    saved.weights.length === axes.length &&
    saved.weights.every(v => Number.isInteger(v) && v >= 0 && v <= 10) &&
    saved.weights.some(Boolean)
  ) {
    state.weights = [...saved.weights];
  }

  if (saved && Array.isArray(saved.selectedIds) && saved.selectedIds.length >= 1 && saved.selectedIds.length <= 4) {
    state.selectedIds = saved.selectedIds.filter(id => typeof id === 'string');
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      theme: state.theme,
      weights: state.weights,
      selectedIds: state.selectedIds
    }));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

function syncLangQueryIfPresent() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', state.lang);
      window.history.replaceState(null, '', url.toString());
    }
  } catch {
    // Ignore history API restrictions.
  }
}

function showToast(message) {
  const el = $('toast');
  clearTimeout(toastTimer);
  el.textContent = message;
  el.hidden = false;
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3000);
}

function reconcileSelection() {
  const valid = [...new Set(state.selectedIds)].filter(id => state.byId.has(id)).slice(0, 4);
  if (valid.length > 0) {
    state.selectedIds = valid;
    return;
  }
  const defaults = DEFAULT_SELECTED_IDS.filter(id => state.byId.has(id));
  if (defaults.length > 0) {
    state.selectedIds = defaults;
    return;
  }
  state.selectedIds = state.apps.slice(0, 3).map(a => a.id);
}

function getAllRanked() {
  // Always rank the entire dataset first before any filtering.
  return rank(state.apps, state.weights);
}

function getFilteredRanked(rankedList) {
  const q = state.query.trim().toLowerCase();
  return rankedList.filter(app => {
    if (state.kindFilter && app.kind !== state.kindFilter) return false;
    if (state.typeFilter && app.type !== state.typeFilter) return false;
    if (!state.coreFilters.every(k => status(app, k) === 'yes')) return false;
    if (!state.extraFilters.every(k => status(app, k) === 'yes')) return false;
    if (q) {
      const hay = [
        app.name,
        app.note,
        app.en,
        app.kind,
        kindLabel(app.kind),
        app.type,
        typeLabel(app.type),
        app.lic,
        licenseLabel(app.lic),
        app.ver
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function matchingPresetIndex() {
  const key = state.weights.join(',');
  return profiles.findIndex(p => p.join(',') === key);
}

function hasActiveFilters() {
  return Boolean(
    state.query.trim() ||
    state.kindFilter ||
    state.typeFilter ||
    state.coreFilters.length ||
    state.extraFilters.length
  );
}

function renderRadarSvg(selectedApps, hoveredApp = null) {
  const dict = t();
  const cx = 230;
  const cy = 182;
  const maxR = 136;
  const step = maxR / 3;
  const xy = (axisIdx, radius) => {
    const angle = (axisIdx * Math.PI) / 3;
    return [cx + Math.sin(angle) * radius, cy - Math.cos(angle) * radius];
  };
  const polyPoints = radiusFn => axes.map((_, j) => {
    const [x, y] = xy(j, radiusFn(j));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  let svg = `<svg class="radar-svg" viewBox="0 0 460 364" role="img" aria-label="${esc(dict.radarAria)}">`;

  for (let level = 3; level >= 1; level--) {
    const fillClass = level % 2 === 1 ? 'radar-ring-alt' : 'radar-ring-card';
    svg += `<polygon points="${polyPoints(() => level * step)}" class="radar-ring ${fillClass}"/>`;
  }

  axes.forEach((axis, j) => {
    const [x, y] = xy(j, maxR);
    const [lx, ly] = xy(j, maxR + 18);
    const anchor = j % 3 === 0 ? 'middle' : j < 3 ? 'start' : 'end';
    const dy = j === 0 ? -4 : j === 3 ? 13 : 4;
    svg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-ring"/>`;
    svg += `<text x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}" class="radar-axis-label">${esc(axisLabel(axis))}</text>`;
  });

  // Scale numerals 1, 2, 3 placed cleanly along 30° bisector so "3" never collides with top vertex
  for (let level = 1; level <= 3; level++) {
    const r = level * step * 0.866;
    const sx = cx + Math.sin(Math.PI / 6) * r + 4;
    const sy = cy - Math.cos(Math.PI / 6) * r + 3;
    svg += `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" class="radar-scale-label">${level}</text>`;
  }

  const hoverIsSelected = hoveredApp && selectedApps.some(a => a.id === hoveredApp.id);

  selectedApps.forEach((app, idx) => {
    const c = seriesColor(idx);
    const dash = SERIES_DASH[idx % SERIES_DASH.length];
    const shape = SERIES_SHAPES[idx % SERIES_SHAPES.length];
    const vals = app.values || counts(app);
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    const isDim = (hoverIsSelected && hoveredApp.id !== app.id) || (hoveredApp && !hoverIsSelected);

    svg += `<g class="radar-series${isDim ? ' is-dim' : ''}">`;
    svg += `<polygon points="${polyPoints(j => vals[j] * step)}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" fill="${c}" fill-opacity="0.13"${dashAttr}/>`;

    axes.forEach((axis, j) => {
      const v = vals[j];
      const [px, py] = xy(j, v * step);
      const title = `${app.name} · ${axisLabel(axis)}: ${v}/3`;
      const r = 5.4 - idx * 0.35;
      if (shape === 'circle') {
        svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" stroke="var(--surface)" stroke-width="1.3"><title>${esc(title)}</title></circle>`;
      } else if (shape === 'square') {
        const s = r * 1.75;
        svg += `<rect x="${(px - s / 2).toFixed(1)}" y="${(py - s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="1.2" fill="${c}" stroke="var(--surface)" stroke-width="1.3"><title>${esc(title)}</title></rect>`;
      } else if (shape === 'diamond') {
        const d = r * 1.25;
        const pts = `${px.toFixed(1)},${(py - d).toFixed(1)} ${(px + d).toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${(py + d).toFixed(1)} ${(px - d).toFixed(1)},${py.toFixed(1)}`;
        svg += `<polygon points="${pts}" fill="${c}" stroke="var(--surface)" stroke-width="1.3"><title>${esc(title)}</title></polygon>`;
      } else {
        const h = r * 1.3;
        const pts = `${px.toFixed(1)},${(py - h).toFixed(1)} ${(px + h).toFixed(1)},${(py + h * 0.85).toFixed(1)} ${(px - h).toFixed(1)},${(py + h * 0.85).toFixed(1)}`;
        svg += `<polygon points="${pts}" fill="${c}" stroke="var(--surface)" stroke-width="1.3"><title>${esc(title)}</title></polygon>`;
      }
    });
    svg += '</g>';
  });

  if (hoveredApp && !hoverIsSelected) {
    const vals = hoveredApp.values || counts(hoveredApp);
    svg += `<polygon class="radar-ghost" points="${polyPoints(j => vals[j] * step)}" stroke="var(--ink)" stroke-width="2.2" stroke-dasharray="5 4" stroke-linejoin="round" fill="var(--ink)" fill-opacity="0.08"/>`;
  }

  svg += '</svg>';
  return svg;
}

function renderSeriesLegend(selectedApps) {
  const dict = t();
  return selectedApps.map((app, idx) => `
    <span class="series-chip">
      <button type="button" class="series-name-btn" data-detail="${esc(app.id)}" aria-label="${esc(dict.inspectAria(app.name))}">
        ${seriesMarkerSvg(idx, 11)}
        <span>${esc(app.name)}</span>
      </button>
      <button type="button" class="series-remove" data-pick="${esc(app.id)}" aria-label="${esc(dict.removeCompareAria(app.name))}">×</button>
    </span>
  `).join('');
}

function renderSourceLinks(app) {
  const entries = Object.entries(app.links || {});
  if (!entries.length) return `<span class="small muted">${esc(t().unknownValue)}</span>`;
  return entries.map(([k, url]) => (
    `<a class="source-link" href="${esc(safeHref(url))}" target="_blank" rel="noopener noreferrer">${esc(linkLabel(k))} <span aria-hidden="true">↗</span></a>`
  )).join('');
}

function renderStaticChrome() {
  const dict = t();
  document.documentElement.lang = state.lang;
  document.title = dict.pageTitle;

  $('skipLink').textContent = dict.skipToContent;
  $('brandTitle').textContent = dict.brandTitle;
  $('mainNav').setAttribute('aria-label', dict.navLabel);
  $('langGroup').setAttribute('aria-label', dict.langLabel);
  applyTheme();

  $('tabRanking').textContent = dict.tabs.ranking;
  $('tabCompareLabel').textContent = dict.tabs.compare;
  $('tabCompareCount').textContent = `${state.selectedIds.length}/4`;
  $('tabMethod').textContent = dict.tabs.method;

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang));
  });

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === state.tab;
    btn.setAttribute('aria-pressed', String(active));
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  const isMethod = state.tab === 'method';
  $('exportCsvLabel').textContent = dict.exportCsv;
  $('exportCsvBtn').title = dict.exportCsv;
  $('weightToggle').setAttribute('aria-label', dict.weightsHeading);
  $('weightToggle').title = dict.weightsHeading;

  const isCustom = matchingPresetIndex() === -1;
  $('weightSplit').classList.toggle('is-custom', isCustom);
  $('weightSplit').classList.toggle('is-open', !isMethod && state.weightsOpen);

  if (isMethod) {
    $('weightsPanel').hidden = true;
    $('weightToggle').setAttribute('aria-expanded', 'false');
  } else {
    $('weightsPanel').hidden = !state.weightsOpen;
    $('weightToggle').setAttribute('aria-expanded', String(state.weightsOpen));
  }

  $('disclosureText').textContent = dict.disclosureText;
  $('disclosureBanner').title = dict.disclosureTooltip;
  $('disclosureLink').textContent = dict.disclosureLink;

  $('weightsHeading').textContent = dict.weightsHeading;
  $('weightsHint').textContent = dict.weightsHint;
  $('equalWeightsBtn').textContent = dict.equalWeights;

  $('footerHomeLink').textContent = dict.footerHome;
  $('footerLegalLink').textContent = dict.footerLegal;
  $('footerUpdated').textContent = dict.footerUpdated;
  $('footerScope').textContent = dict.footerScope;
  $('resetDefaultsBtn').textContent = dict.resetDefaults;

  if (!state.loaded) {
    const box = $('statusBox');
    box.textContent = box.classList.contains('error') ? dict.loadError : dict.loading;
  }
}

function renderWeightsPanel() {
  $('slidersGrid').innerHTML = axes.map((axis, idx) => {
    const criteriaText = [...axis[0]].map(k => featureLabel(k)).join(' · ');
    return `
      <label class="slider-card">
        <span class="slider-head">
          <strong>${esc(axisLabel(axis))}</strong>
          <span class="slider-val" id="weightVal-${idx}">${state.weights[idx]}/10</span>
        </span>
        <input type="range" min="0" max="10" step="1" value="${state.weights[idx]}" data-weight="${idx}" aria-label="${esc(axisLabel(axis))}">
        <span class="slider-criteria">${esc(criteriaText)}</span>
      </label>
    `;
  }).join('');
}

function renderRankingToolbar(filteredCount = state.apps.length) {
  const dict = t();
  const searchEl = $('searchInput');
  searchEl.placeholder = dict.searchPlaceholder;
  searchEl.setAttribute('aria-label', dict.searchAria);
  if (searchEl.value !== state.query) searchEl.value = state.query;
  $('clearSearchBtn').hidden = !state.query;
  $('clearSearchBtn').setAttribute('aria-label', dict.clearSearch);

  // Weight preset select
  $('presetSelectLabel').textContent = dict.presetSelectLabel;
  $('presetSelect').setAttribute('aria-label', dict.presetSelectLabel);
  const activePreset = matchingPresetIndex();
  $('presetSelect').innerHTML = dict.presets.map((label, idx) => (
    `<option value="${idx}"${idx === activePreset ? ' selected' : ''}>${esc(label)}</option>`
  )).join('') + `<option value="custom" disabled${activePreset === -1 ? ' selected' : ''}>${esc(dict.presetCustom)}</option>`;
  $('weightSplit').classList.toggle('is-custom', activePreset === -1);

  // Source kind select with dataset counts
  $('kindSelectLabel').textContent = dict.kindSelectLabel;
  $('kindSelect').setAttribute('aria-label', dict.kindSelectLabel);
  const kindCounts = {};
  for (const app of state.apps) {
    kindCounts[app.kind] = (kindCounts[app.kind] || 0) + 1;
  }
  $('kindSelect').innerHTML = `<option value="">${esc(dict.allKinds)} (${state.apps.length})</option>` +
    KIND_ORDER.filter(k => kindCounts[k]).map(k => (
      `<option value="${esc(k)}"${state.kindFilter === k ? ' selected' : ''}>${esc(kindLabel(k))} (${kindCounts[k]})</option>`
    )).join('');

  // Keyboard type select with dataset counts
  $('typeSelectLabel').textContent = dict.typeSelectLabel;
  $('typeSelect').setAttribute('aria-label', dict.typeSelectLabel);
  const typeCounts = {};
  for (const app of state.apps) {
    typeCounts[app.type] = (typeCounts[app.type] || 0) + 1;
  }
  $('typeSelect').innerHTML = `<option value="">${esc(dict.allTypes)} (${state.apps.length})</option>` +
    TYPE_ORDER.filter(tp => typeCounts[tp]).map(tp => (
      `<option value="${esc(tp)}"${state.typeFilter === tp ? ' selected' : ''}>${esc(typeLabel(tp))} (${typeCounts[tp]})</option>`
    )).join('');

  // Core feature filter chips (rendered both inline >=1240px and in popover <1240px)
  const coreChipsHtml = CORE_FILTERS.map(key => {
    const active = state.coreFilters.includes(key);
    return `
      <button type="button" class="filter-chip" data-core-filter="${key}" aria-pressed="${active}" title="${esc(featureLabel(key))}">
        <span class="chip-check" aria-hidden="true">${active ? '✓' : '+'}</span>
        <span>${esc(dict.coreFilterNames[key])}</span>
      </button>
    `;
  }).join('');
  $('coreFilterChips').innerHTML = coreChipsHtml;
  $('popoverCoreLabel').textContent = dict.popoverCoreLabel;
  $('popoverCoreChips').innerHTML = coreChipsHtml;

  // Extra feature filter chips (unscored, inside popover)
  $('extraFilterLabel').textContent = dict.extraFilterLabel;
  $('extraFilterChips').innerHTML = EXTRA_KEYS.map(key => {
    const active = state.extraFilters.includes(key);
    return `
      <button type="button" class="filter-chip extra-chip" data-extra-filter="${key}" aria-pressed="${active}" title="${esc(featureLabel(key))}">
        <span class="chip-check" aria-hidden="true">${active ? '✓' : '+'}</span>
        <span>${esc(dict.extraFilterShort[key])}</span>
      </button>
    `;
  }).join('');

  // Popover button & badge
  const isCompactViewport = window.innerWidth <= 1240;
  const popoverActiveCount =
    (state.kindFilter ? 1 : 0) +
    (state.typeFilter ? 1 : 0) +
    state.extraFilters.length +
    (isCompactViewport ? state.coreFilters.length : 0);

  $('filterBtnLabel').textContent = dict.filterBtn;
  $('filterPopoverBtn').setAttribute('aria-expanded', String(state.filterPopoverOpen));
  $('filterPopoverBtn').classList.toggle('has-active', popoverActiveCount > 0);
  $('filterActiveCount').hidden = popoverActiveCount === 0;
  $('filterActiveCount').textContent = String(popoverActiveCount);
  $('filterPopover').hidden = !state.filterPopoverOpen;
  $('popoverMatchCount').textContent = filteredCount === state.apps.length
    ? dict.countAll(state.apps.length)
    : dict.countFiltered(filteredCount, state.apps.length);
  $('popoverResetBtn').textContent = dict.resetFilters;
  $('popoverResetBtn').hidden = !hasActiveFilters();

  // Active removable pills bar (only visible when popover filters are active, or core filters on compact viewport)
  const pills = [];
  if (isCompactViewport) {
    for (const k of state.coreFilters) {
      pills.push(`<button type="button" class="active-pill" data-core-filter="${k}">${esc(dict.coreFilterNames[k])} <span aria-hidden="true">×</span></button>`);
    }
  }
  if (state.kindFilter) {
    pills.push(`<button type="button" class="active-pill" data-clear-kind="1">${esc(kindLabel(state.kindFilter))} <span aria-hidden="true">×</span></button>`);
  }
  if (state.typeFilter) {
    pills.push(`<button type="button" class="active-pill" data-clear-type="1">${esc(typeLabel(state.typeFilter))} <span aria-hidden="true">×</span></button>`);
  }
  for (const k of state.extraFilters) {
    pills.push(`<button type="button" class="active-pill is-extra" data-extra-filter="${k}">${esc(dict.extraFilterShort[k])} <span aria-hidden="true">×</span></button>`);
  }
  $('activeFilterBar').hidden = pills.length === 0;
  $('activeFilterPills').innerHTML = pills.join('');
  $('resetFiltersBtn').textContent = dict.resetFilters;
}

function updateAsideRadarOnly(rankedAll) {
  const rankedById = new Map(rankedAll.map(a => [a.id, a]));
  const selectedApps = state.selectedIds.map(id => rankedById.get(id)).filter(Boolean);
  const hoveredApp = state.hoveredId ? rankedById.get(state.hoveredId) || null : null;
  $('asideRadar').innerHTML = renderRadarSvg(selectedApps, hoveredApp);
}

function renderRankingView(rankedAll) {
  const dict = t();
  const filtered = getFilteredRanked(rankedAll);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  state.page = Math.max(0, Math.min(state.page, totalPages - 1));

  renderRankingToolbar(filtered.length);

  $('listCountHeading').textContent = filtered.length === state.apps.length
    ? dict.countAll(state.apps.length)
    : dict.countFiltered(filtered.length, state.apps.length);
  $('rankScopeNote').textContent = dict.rankScopeNote(state.apps.length);

  $('colRank').textContent = dict.cols.rank;
  $('colKeyboard').textContent = dict.cols.keyboard;
  $('colCoverage').textContent = dict.cols.coverage;
  $('colScore').textContent = dict.cols.score;
  $('colCompare').textContent = dict.cols.compare;

  const slice = filtered.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE);
  if (!slice.length) {
    $('rankingRows').innerHTML = `
      <div class="empty-state">
        <p>${esc(dict.emptyResults)}</p>
        <button type="button" class="btn btn-sm" id="inlineResetBtn">${esc(dict.resetFilters)}</button>
      </div>
    `;
  } else {
    $('rankingRows').innerHTML = slice.map(app => {
      const selIdx = state.selectedIds.indexOf(app.id);
      const isSelected = selIdx >= 0;
      const colorStyle = isSelected ? ` style="--series-color:${seriesColor(selIdx)}"` : '';
      const extraCount = EXTRA_KEYS.filter(k => status(app, k) === 'yes').length;
      const pickAria = isSelected ? dict.removeCompareAria(app.name) : dict.addCompareAria(app.name);
      const unkPct = Math.min(100 - app.score, Math.round((app.unknown / 18) * 100));

      const metaParts = [];
      if (app.kind === 'Kandidat') {
        metaParts.push(`<span class="meta-tag is-candidate">${esc(kindLabel(app.kind))}</span>`);
      } else {
        metaParts.push(`<span>${esc(kindLabel(app.kind))}</span>`);
      }
      if (app.type !== 'general') {
        metaParts.push(`<span class="kb-meta-dot" aria-hidden="true">·</span><span>${esc(typeLabel(app.type))}</span>`);
      }
      if (extraCount) {
        metaParts.push(`<span class="kb-meta-dot" aria-hidden="true">·</span><span>${esc(dict.extraBadge(extraCount))}</span>`);
      }

      return `
        <div class="kb-row${isSelected ? ' is-selected' : ''}" data-row-id="${esc(app.id)}"${colorStyle}>
          <span class="kb-rank">#${app.rank}</span>
          <button type="button" class="kb-main-btn" data-detail="${esc(app.id)}" aria-label="${esc(dict.inspectAria(app.name))}">
            <span class="kb-name-line">
              ${isSelected ? seriesMarkerSvg(selIdx, 11) : ''}
              <span class="kb-name">${esc(app.name)}</span>
            </span>
            <span class="kb-meta-line">${metaParts.join('')}</span>
          </button>
          <div class="kb-meter">
            <div class="score-bar" aria-hidden="true">
              <div class="score-fill" style="width:${app.score}%"></div>
              ${unkPct > 0 ? `<div class="score-unk" style="width:${unkPct}%"></div>` : ''}
            </div>
            <div class="kb-evidence-meta">
              <span>${esc(dict.docOnly(app.y.length))}</span>
              <span aria-hidden="true">·</span>
              <span class="unk-text" title="${esc(dict.statusLong.unknown)}">${esc(app.unknown > 0 ? dict.unkPill(app.unknown) : dict.unkNone)}</span>
            </div>
          </div>
          <span class="kb-score">${app.score}</span>
          <button type="button" class="pick-btn${isSelected ? ' is-on' : ''}" data-pick="${esc(app.id)}" aria-pressed="${isSelected}" aria-label="${esc(pickAria)}">${isSelected ? `✓${selIdx + 1}` : '+'}</button>
        </div>
      `;
    }).join('');
  }

  const start = filtered.length ? state.page * PAGE_SIZE + 1 : 0;
  const end = Math.min((state.page + 1) * PAGE_SIZE, filtered.length);
  $('pageRangeText').textContent = dict.pageRange(start, end, filtered.length);
  $('pageNumText').textContent = dict.pageOf(state.page + 1, totalPages);
  $('prevPageBtn').disabled = state.page === 0;
  $('nextPageBtn').disabled = state.page >= totalPages - 1;
  $('prevPageBtn').setAttribute('aria-label', dict.prevPage);
  $('nextPageBtn').setAttribute('aria-label', dict.nextPage);

  // Aside Radar Card
  const rankedById = new Map(rankedAll.map(a => [a.id, a]));
  const selectedApps = state.selectedIds.map(id => rankedById.get(id)).filter(Boolean);
  const hoveredApp = state.hoveredId ? rankedById.get(state.hoveredId) || null : null;

  $('radarAsideHeading').textContent = dict.radarHeading;
  $('selectedCountBadge').textContent = dict.selectedOfMax(selectedApps.length);
  $('asideLegend').innerHTML = renderSeriesLegend(selectedApps);
  $('asideRadar').innerHTML = renderRadarSvg(selectedApps, hoveredApp);
  const ec = dict.evidenceCols;
  $('asideEvidence').innerHTML = `
    <div class="evidence-head" aria-hidden="true">
      <span></span>
      <span class="evidence-cols">
        <span>${esc(ec.rank)}</span>
        <span>${esc(ec.score)}</span>
        <span>${esc(ec.doc)}</span>
        <span>${esc(ec.unk)}</span>
        <span>${esc(ec.extra)}</span>
      </span>
    </div>
    ${selectedApps.map((app, idx) => {
      const exCount = EXTRA_KEYS.filter(k => status(app, k) === 'yes').length;
      return `
        <div class="evidence-row">
          <span class="evidence-name">${seriesMarkerSvg(idx, 10)} ${esc(app.name)}</span>
          <span class="evidence-cols">
            <span>#${app.rank}</span>
            <span class="evidence-score">${app.score}/100</span>
            <span>${app.y.length}/18</span>
            <span>${app.unknown}</span>
            <span>${exCount ? `+${exCount}` : '–'}</span>
          </span>
        </div>
      `;
    }).join('')}
  `;
  $('asideNote').textContent = dict.asideNote;
  $('openCompareBtn').textContent = dict.openCompare;
}

function renderCompareView(rankedAll) {
  const dict = t();
  const rankedById = new Map(rankedAll.map(a => [a.id, a]));
  const selectedApps = state.selectedIds.map(id => rankedById.get(id)).filter(Boolean);
  const remaining = [...state.apps]
    .filter(a => !state.selectedIds.includes(a.id))
    .sort((a, b) => a.name.localeCompare(b.name, state.lang === 'de' ? 'de' : 'en'));

  const colSpan = selectedApps.length + 1;

  const matrixRow = (label, cellFn) => `
    <tr>
      <td>${esc(label)}</td>
      ${selectedApps.map((app, idx) => `<td>${cellFn(app, idx)}</td>`).join('')}
    </tr>
  `;

  let tbody = '';
  tbody += matrixRow(dict.matrixRankRow(state.apps.length), app => `<span class="mono"><strong>#${app.rank}</strong></span>`);
  tbody += matrixRow(dict.matrixScoreRow, app => `<span class="score-cell">${app.score}</span>`);
  tbody += matrixRow(dict.matrixDocRow, app => `<span class="mono">${app.y.length} / 18</span>`);
  tbody += matrixRow(dict.matrixUnkRow, app => `<span class="mono">${app.unknown} / 18</span>`);

  axes.forEach((axis, axisIdx) => {
    tbody += `<tr class="group-row"><td colspan="${colSpan}">${esc(axisLabel(axis))} · ${esc(dict.matrixAxisWeight(state.weights[axisIdx]))}</td></tr>`;
    for (const key of axis[0]) {
      tbody += matrixRow(featureLabel(key), app => statusPillHtml(status(app, key)));
    }
  });

  tbody += `<tr class="group-row is-extra-group"><td colspan="${colSpan}">${esc(dict.matrixExtraGroup)}</td></tr>`;
  for (const key of EXTRA_KEYS) {
    tbody += matrixRow(featureLabel(key), app => statusPillHtml(status(app, key)));
  }

  tbody += `<tr class="group-row"><td colspan="${colSpan}">${esc(dict.matrixContextGroup)}</td></tr>`;
  tbody += matrixRow(dict.metaLabels.kind, app => esc(kindLabel(app.kind)));
  tbody += matrixRow(dict.metaLabels.type, app => esc(typeLabel(app.type)));
  tbody += matrixRow(dict.metaLabels.ver, app => esc(app.ver || dict.unknownValue));
  tbody += matrixRow(dict.metaLabels.lic, app => esc(licenseLabel(app.lic)));
  tbody += matrixRow(dict.metaLabels.flags, app => esc(formatFlags(app)));
  tbody += matrixRow(dict.metaLabels.size, app => `<span class="mono">${esc(formatApkSize(app.size))}</span>`);

  const activePresetIdx = matchingPresetIndex();
  const activePresetLabel = activePresetIdx >= 0 ? dict.presets[activePresetIdx] : dict.presetCustom;

  $('view-compare').innerHTML = `
    <div class="compare-toolbar panel pad-sm">
      <div class="series-legend" style="margin-top:0">${renderSeriesLegend(selectedApps)}</div>
      <div class="compare-controls">
        <select id="compareAddSelect" class="ctrl-select" aria-label="${esc(dict.compareSelectAria)}"${selectedApps.length >= 4 ? ' disabled' : ''}>
          <option value="">${esc(dict.compareSelectPrompt)}</option>
          ${remaining.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-sm" id="btnBigThree">${esc(dict.presetBigThree)}</button>
        <button type="button" class="btn btn-sm" id="btnTopFour">${esc(dict.presetTopFour)}</button>
        <button type="button" class="btn btn-sm" id="compareWeightToggle" aria-expanded="${state.weightsOpen}" aria-controls="weightsPanel">${esc(dict.weightsBtn)} <span class="pill-mini">${esc(activePresetLabel)}</span></button>
        <button type="button" class="btn btn-sm btn-primary" id="compareExportCsvBtn">${esc(dict.exportCsv)}</button>
      </div>
    </div>

    <div class="compare-top-grid">
      <div class="panel pad">
        <div class="panel-head compact-head">
          <h2>${esc(dict.radarHeading)}</h2>
          <span class="count-pill">${esc(dict.selectedOfMax(selectedApps.length))}</span>
        </div>
        <div class="radar-wrap">${renderRadarSvg(selectedApps)}</div>
        <p class="small muted">${esc(dict.asideNote)}</p>
      </div>

      <div class="compare-cards-grid">
        ${selectedApps.map((app, idx) => {
          const exCount = EXTRA_KEYS.filter(k => status(app, k) === 'yes').length;
          return `
            <article class="panel compare-summary-card">
              <div class="compare-card-head">
                <h3 class="compare-card-title">
                  ${seriesMarkerSvg(idx, 12)}
                  <button type="button" data-detail="${esc(app.id)}">${esc(app.name)}</button>
                </h3>
                <span class="compare-card-score">${app.score}</span>
              </div>
              <div class="kb-badges">
                <span class="meta-tag">#${app.rank}</span>
                <span class="meta-tag${app.kind === 'Kandidat' ? ' is-candidate' : ''}">${esc(kindLabel(app.kind))}</span>
                <span class="meta-tag">${esc(typeLabel(app.type))}</span>
                <span class="meta-tag">${esc(dict.docShort(app.y.length, app.unknown))}</span>
                ${exCount ? `<span class="meta-tag is-extra">${esc(dict.extraBadge(exCount))}</span>` : ''}
              </div>
              <p class="compare-card-note">${esc(appNote(app))}</p>
              <div class="source-links">${renderSourceLinks(app)}</div>
            </article>
          `;
        }).join('')}
      </div>
    </div>

    <section class="panel" aria-labelledby="matrixHeading">
      <div class="panel-head matrix-head">
        <h2 id="matrixHeading">${esc(dict.matrixHeading)}</h2>
        <div class="matrix-legend">
          <span class="status-pill status-yes"><span class="status-sym" aria-hidden="true">✓</span><span>${esc(dict.legendYes)}</span></span>
          <span class="status-pill status-no"><span class="status-sym" aria-hidden="true">×</span><span>${esc(dict.legendNo)}</span></span>
          <span class="status-pill status-unknown"><span class="status-sym" aria-hidden="true">?</span><span>${esc(dict.legendUnk)}</span></span>
        </div>
      </div>
      <div class="table-scroll">
        <table class="matrix-table">
          <thead>
            <tr>
              <th scope="col">${esc(dict.matrixFeatureCol)}</th>
              ${selectedApps.map((app, idx) => `
                <th scope="col">
                  <span class="matrix-col-head">
                    ${seriesMarkerSvg(idx, 11)}
                    <button type="button" class="matrix-col-btn" data-detail="${esc(app.id)}">${esc(app.name)}</button>
                  </span>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>${tbody}</tbody>
        </table>
      </div>
    </section>
  `;
}

function renderMethodView() {
  const m = t().method;
  $('view-method').innerHTML = `
    <div class="scope-grid">
      ${m.stats.map(s => `
        <div class="panel scope-stat">
          <span class="scope-num">${esc(s.num)}</span>
          <span class="scope-label">${esc(s.label)}</span>
          <span class="small muted">${esc(s.sub)}</span>
        </div>
      `).join('')}
    </div>

    <div class="panel method-prose">
      <section class="method-section coi-box">
        <h2>${esc(m.coiTitle)}</h2>
        <p>${esc(m.coiBody)}</p>
      </section>

      <section class="method-section">
        <h2>${esc(m.scopeTitle)}</h2>
        <p>${esc(m.scopeBody1)}</p>
        <p>${esc(m.scopeBody2)}</p>
      </section>

      <section class="method-section">
        <h2>${esc(m.scoringTitle)}</h2>
        <p>${esc(m.scoringBody1)}</p>
        <div class="formula-box">${esc(m.scoringFormula)}</div>
        <p style="margin-top:10px">${esc(m.scoringBody2)}</p>
      </section>

      <section class="method-section">
        <h2>${esc(m.limitsTitle)}</h2>
        <ul>
          ${m.limitsBullets.map(item => `<li>${esc(item)}</li>`).join('')}
        </ul>
      </section>

      <section class="method-section">
        <h2>${esc(m.privacyTitle)}</h2>
        <p>${esc(m.privacyBody)}</p>
      </section>
    </div>
  `;
}

function renderDetailDialog(appId) {
  const rankedAll = getAllRanked();
  const app = rankedAll.find(a => a.id === appId);
  if (!app) return;

  const dict = t();
  const isSelected = state.selectedIds.includes(app.id);
  const exYesCount = EXTRA_KEYS.filter(k => status(app, k) === 'yes').length;

  const dialog = $('detailDialog');
  dialog.innerHTML = `
    <div class="dialog-shell">
      <div class="dialog-head">
        <div class="dialog-title-wrap">
          <div class="dialog-title-row">
            <h2 id="detailTitle">${esc(app.name)}</h2>
            <span class="meta-tag">#${app.rank}</span>
            <span class="meta-tag${app.kind === 'Kandidat' ? ' is-candidate' : ''}">${esc(kindLabel(app.kind))}</span>
            <span class="meta-tag">${esc(typeLabel(app.type))}</span>
          </div>
          <span class="small muted mono">${esc(app.ver || dict.unknownValue)} · ${esc(licenseLabel(app.lic))}</span>
        </div>
        <button type="button" class="btn btn-sm" id="detailCloseBtn" aria-label="${esc(dict.detailClose)}">✕</button>
      </div>

      <div class="dialog-body">
        ${app.id === 'plektra' ? `<div class="notice-banner" style="margin-bottom:0"><div class="notice-icon" aria-hidden="true">i</div><p class="notice-text">${esc(dict.candidateDisclosure)}</p></div>` : ''}

        <p>${esc(appNote(app))}</p>

        <div class="dialog-metrics">
          <div class="metric-tile">
            <span class="label">${esc(dict.matrixScoreRow)}</span>
            <span class="val mono" style="color:var(--accent)">${app.score} / 100</span>
          </div>
          <div class="metric-tile">
            <span class="label">${esc(dict.metaLabels.size)}</span>
            <span class="val mono">${esc(formatApkSize(app.size))}</span>
          </div>
          <div class="metric-tile">
            <span class="label">${esc(dict.metaLabels.flags)}</span>
            <span class="val">${esc(formatFlags(app))}</span>
          </div>
        </div>

        <div class="evidence-box">
          <strong>${esc(dict.detailEvidenceSummary(app.y.length, app.n.length, app.unknown, exYesCount))}</strong>
          <span class="small muted">${esc(dict.detailUnknownCaveat)}</span>
        </div>

        <div>
          <h3 style="font-size:13.5px;margin-bottom:8px">${esc(dict.detailSourcesHeading)}</h3>
          <div class="source-links">${renderSourceLinks(app)}</div>
        </div>

        <div class="detail-axis-group">
          <h3><span>${esc(dict.detailScoredHeading)}</span></h3>
          ${axes.map((axis, idx) => `
            <div class="detail-axis-group">
              <h3>
                <span>${esc(axisLabel(axis))}</span>
                <span class="small muted mono">${app.values[idx]}/3 · ${esc(dict.matrixAxisWeight(state.weights[idx]))}</span>
              </h3>
              ${[...axis[0]].map(key => `
                <div class="detail-feature-row">
                  <span>${esc(featureLabel(key))}</span>
                  ${statusPillHtml(status(app, key))}
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>

        <div class="detail-axis-group">
          <h3>
            <span>${esc(dict.detailExtrasHeading)}</span>
            <span class="small muted mono">${exYesCount}/${EXTRA_KEYS.length}</span>
          </h3>
          ${EXTRA_KEYS.map(key => `
            <div class="detail-feature-row">
              <span>${esc(featureLabel(key))}</span>
              ${statusPillHtml(status(app, key))}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="dialog-foot">
        <button type="button" class="btn btn-primary" id="detailToggleCompareBtn">
          ${esc(isSelected ? dict.detailRemoveCompare : dict.detailAddCompare)}
        </button>
        ${isSelected ? `<button type="button" class="btn" id="detailOpenCompareBtn">${esc(dict.detailViewCompare)}</button>` : ''}
      </div>
    </div>
  `;

  $('detailCloseBtn').onclick = () => dialog.close();
  $('detailToggleCompareBtn').onclick = () => {
    toggleSelect(app.id);
    if (dialog.open) {
      renderDetailDialog(app.id);
      $('detailToggleCompareBtn')?.focus();
    }
  };
  const openCompareBtn = $('detailOpenCompareBtn');
  if (openCompareBtn) {
    openCompareBtn.onclick = () => {
      dialog.close();
      state.tab = 'compare';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
  }
}

function openDetail(appId, triggerEl = null) {
  lastDialogTrigger = triggerEl || document.activeElement;
  state.openDetailId = appId;
  renderDetailDialog(appId);
  const dialog = $('detailDialog');
  if (!dialog.open) dialog.showModal();
}

function toggleSelect(appId) {
  const dict = t();
  if (state.selectedIds.includes(appId)) {
    if (state.selectedIds.length <= 1) {
      showToast(dict.toastMinSelected);
      return;
    }
    state.selectedIds = state.selectedIds.filter(id => id !== appId);
  } else {
    if (state.selectedIds.length >= 4) {
      showToast(dict.toastMaxSelected);
      return;
    }
    state.selectedIds = [...state.selectedIds, appId];
  }
  saveSettings();
  renderAll();
}

function exportCsv() {
  const dict = t();
  const h = dict.csvHeaders;
  const rankedAll = getAllRanked();
  const rowsToExport = state.tab === 'compare'
    ? rankedAll.filter(a => state.selectedIds.includes(a.id))
    : getFilteredRanked(rankedAll);

  const scoredKeys = axes.flatMap(a => [...a[0]]);
  const headerRow = [
    h.rank,
    h.name,
    h.score,
    h.documented,
    h.excluded,
    h.unknown,
    h.kind,
    h.type,
    h.ver,
    h.lic,
    h.flags,
    h.size,
    ...axes.map(a => `${h.weightPrefix}${axisLabel(a)}`),
    ...scoredKeys.map(k => featureLabel(k)),
    ...EXTRA_KEYS.map(k => `${featureLabel(k)}${h.extraSuffix}`),
    h.note,
    h.sources
  ];

  const dataRows = rowsToExport.map(app => [
    app.rank,
    app.name,
    app.score,
    app.y.length,
    app.n.length,
    app.unknown,
    kindLabel(app.kind),
    typeLabel(app.type),
    app.ver || dict.unknownValue,
    licenseLabel(app.lic),
    formatFlags(app),
    Number.isFinite(app.size) && app.size > 0 ? app.size : dict.unknownValue,
    ...state.weights,
    ...scoredKeys.map(k => dict.csvStatus[status(app, k)]),
    ...EXTRA_KEYS.map(k => dict.csvStatus[status(app, k)]),
    appNote(app),
    Object.values(app.links || {}).join(' ')
  ]);

  const quoteCell = cell => `"${String(cell ?? '').replaceAll('"', '""')}"`;
  const csvBody = [headerRow, ...dataRows]
    .map(row => row.map(quoteCell).join(dict.csvDelimiter))
    .join('\r\n');

  const blob = new Blob(['\ufeff' + csvBody], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = dict.csvFilename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
  showToast(dict.toastCsvExported(rowsToExport.length));
}

function resetFilters() {
  state.query = '';
  state.kindFilter = '';
  state.typeFilter = '';
  state.coreFilters = [];
  state.extraFilters = [];
  state.page = 0;
  renderAll();
}

function resetDefaults() {
  state.theme = 'auto';
  state.tab = 'ranking';
  state.weights = [...profiles[0]];
  state.selectedIds = [...DEFAULT_SELECTED_IDS];
  reconcileSelection();
  state.weightsOpen = false;
  state.query = '';
  state.kindFilter = '';
  state.typeFilter = '';
  state.coreFilters = [];
  state.extraFilters = [];
  state.page = 0;
  saveSettings();
  renderAll();
  showToast(t().toastDefaultsRestored);
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderAll() {
  applyTheme();
  renderStaticChrome();

  if (!state.loaded) return;

  renderWeightsPanel();

  $('view-ranking').hidden = state.tab !== 'ranking';
  $('view-compare').hidden = state.tab !== 'compare';
  $('view-method').hidden = state.tab !== 'method';

  const rankedAll = getAllRanked();
  if (state.tab === 'ranking') {
    renderRankingView(rankedAll);
  } else if (state.tab === 'compare') {
    renderCompareView(rankedAll);
  } else {
    renderMethodView();
  }

  if (state.openDetailId && $('detailDialog').open) {
    renderDetailDialog(state.openDetailId);
  }
}

function bindEvents() {
  // Gracefully hide optional Plektra icon if unavailable in standalone preview
  const logoImg = $('plektraLogo');
  if (logoImg) {
    logoImg.addEventListener('error', () => {
      logoImg.hidden = true;
    });
  }

  // Theme cycle button (auto -> light -> dark)
  $('themeToggleBtn').addEventListener('click', () => {
    const order = ['auto', 'light', 'dark'];
    state.theme = order[(order.indexOf(state.theme) + 1) % order.length];
    saveSettings();
    renderAll();
  });
  mediaDark.addEventListener('change', () => {
    if (state.theme === 'auto') renderAll();
  });

  // Weights drawer toggle & equal button
  $('weightToggle').addEventListener('click', () => {
    state.weightsOpen = !state.weightsOpen;
    state.filterPopoverOpen = false;
    renderStaticChrome();
    if (state.loaded && state.tab === 'ranking') renderRankingToolbar(getFilteredRanked(getAllRanked()).length);
  });

  // Unified filter popover toggle, outside-click & Escape handling
  $('filterPopoverBtn').addEventListener('click', e => {
    e.stopPropagation();
    state.filterPopoverOpen = !state.filterPopoverOpen;
    renderRankingToolbar(getFilteredRanked(getAllRanked()).length);
  });

  document.addEventListener('click', e => {
    if (state.filterPopoverOpen && !$('filterPopoverWrap').contains(e.target)) {
      state.filterPopoverOpen = false;
      renderRankingToolbar(getFilteredRanked(getAllRanked()).length);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.filterPopoverOpen) {
      state.filterPopoverOpen = false;
      renderRankingToolbar(getFilteredRanked(getAllRanked()).length);
      $('filterPopoverBtn').focus();
    }
  });

  $('popoverResetBtn').addEventListener('click', resetFilters);

  // Live row <-> radar hover/focus coupling
  const rowsEl = $('rankingRows');
  const setHover = id => {
    if (state.hoveredId === id || !state.loaded) return;
    state.hoveredId = id;
    updateAsideRadarOnly(getAllRanked());
  };
  rowsEl.addEventListener('pointerover', e => {
    const row = e.target.closest('.kb-row[data-row-id]');
    setHover(row ? row.dataset.rowId : null);
  });
  rowsEl.addEventListener('pointerleave', () => setHover(null));
  rowsEl.addEventListener('focusin', e => {
    const row = e.target.closest('.kb-row[data-row-id]');
    setHover(row ? row.dataset.rowId : null);
  });
  rowsEl.addEventListener('focusout', e => {
    if (!rowsEl.contains(e.relatedTarget)) setHover(null);
  });

  // Keep popover badge & active pills synced across 1240px breakpoint
  let lastCompact = window.innerWidth <= 1240;
  window.addEventListener('resize', () => {
    const nowCompact = window.innerWidth <= 1240;
    if (nowCompact !== lastCompact && state.loaded && state.tab === 'ranking') {
      lastCompact = nowCompact;
      renderRankingToolbar(getFilteredRanked(getAllRanked()).length);
    }
  });

  $('equalWeightsBtn').addEventListener('click', () => {
    state.weights = [...profiles[0]];
    state.page = 0;
    saveSettings();
    renderAll();
  });

  $('exportCsvBtn').addEventListener('click', exportCsv);
  $('resetDefaultsBtn').addEventListener('click', resetDefaults);

  // Sliders input
  $('slidersGrid').addEventListener('input', e => {
    const input = e.target.closest('input[data-weight]');
    if (!input) return;
    const idx = Number(input.dataset.weight);
    const val = Number(input.value);
    state.weights[idx] = val;
    if (!state.weights.some(Boolean)) {
      state.weights[idx] = 1;
      input.value = '1';
      showToast(t().toastMinWeight);
    }
    state.page = 0;
    saveSettings();

    // Update badge, preset selector, and active view without destroying focused slider
    const valEl = $(`weightVal-${idx}`);
    if (valEl) valEl.textContent = `${state.weights[idx]}/10`;
    const activePreset = matchingPresetIndex();
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === activePreset));
    });
    const rankedAll = getAllRanked();
    if (state.tab === 'ranking') renderRankingView(rankedAll);
    else if (state.tab === 'compare') renderCompareView(rankedAll);
  });

  // Search & selects
  $('searchInput').addEventListener('input', e => {
    state.query = e.target.value;
    state.page = 0;
    if (state.loaded) renderRankingView(getAllRanked());
  });

  $('clearSearchBtn').addEventListener('click', () => {
    state.query = '';
    state.page = 0;
    $('searchInput').focus();
    if (state.loaded) renderRankingView(getAllRanked());
  });

  $('presetSelect').addEventListener('change', e => {
    const idx = Number(e.target.value);
    if (profiles[idx]) {
      state.weights = [...profiles[idx]];
      state.page = 0;
      saveSettings();
      renderAll();
    }
  });

  $('kindSelect').addEventListener('change', e => {
    state.kindFilter = e.target.value;
    state.page = 0;
    if (state.loaded) renderRankingView(getAllRanked());
  });

  $('typeSelect').addEventListener('change', e => {
    state.typeFilter = e.target.value;
    state.page = 0;
    if (state.loaded) renderRankingView(getAllRanked());
  });

  $('resetFiltersBtn').addEventListener('click', resetFilters);

  // Pagination
  $('prevPageBtn').addEventListener('click', () => {
    if (state.page > 0) {
      state.page -= 1;
      renderRankingView(getAllRanked());
      $('listCountHeading').scrollIntoView({ block: 'nearest' });
    }
  });

  $('nextPageBtn').addEventListener('click', () => {
    state.page += 1;
    renderRankingView(getAllRanked());
    $('listCountHeading').scrollIntoView({ block: 'nearest' });
  });

  // Compare add dropdown (delegated on view-compare)
  $('view-compare').addEventListener('change', e => {
    if (e.target && e.target.id === 'compareAddSelect' && e.target.value) {
      toggleSelect(e.target.value);
    }
  });

  // Backdrop click closes dialog
  $('detailDialog').addEventListener('click', e => {
    if (e.target === $('detailDialog')) {
      $('detailDialog').close();
    }
  });
  $('detailDialog').addEventListener('close', () => {
    state.openDetailId = null;
    if (lastDialogTrigger && lastDialogTrigger.isConnected) {
      lastDialogTrigger.focus();
    }
    lastDialogTrigger = null;
  });

  // Global delegated button clicks
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.lang) {
      const nextLang = btn.dataset.lang;
      if ((nextLang === 'de' || nextLang === 'en') && nextLang !== state.lang) {
        state.lang = nextLang;
        saveSettings();
        syncLangQueryIfPresent();
        renderAll();
      }
      return;
    }

    if (btn.dataset.tab) {
      state.tab = btn.dataset.tab;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (btn.dataset.preset !== undefined) {
      const idx = Number(btn.dataset.preset);
      if (profiles[idx]) {
        state.weights = [...profiles[idx]];
        state.page = 0;
        saveSettings();
        renderAll();
        document.querySelector(`button[data-preset="${idx}"]`)?.focus();
      }
      return;
    }

    if (btn.dataset.clearKind) {
      state.kindFilter = '';
      state.page = 0;
      renderRankingView(getAllRanked());
      return;
    }

    if (btn.dataset.clearType) {
      state.typeFilter = '';
      state.page = 0;
      renderRankingView(getAllRanked());
      return;
    }

    if (btn.dataset.coreFilter) {
      const k = btn.dataset.coreFilter;
      state.coreFilters = state.coreFilters.includes(k)
        ? state.coreFilters.filter(x => x !== k)
        : [...state.coreFilters, k];
      state.page = 0;
      renderRankingView(getAllRanked());
      return;
    }

    if (btn.dataset.extraFilter) {
      const k = btn.dataset.extraFilter;
      state.extraFilters = state.extraFilters.includes(k)
        ? state.extraFilters.filter(x => x !== k)
        : [...state.extraFilters, k];
      state.page = 0;
      renderRankingView(getAllRanked());
      return;
    }

    if (btn.dataset.pick) {
      const pickId = btn.dataset.pick;
      const fromRows = Boolean(btn.closest('#rankingRows'));
      toggleSelect(pickId);
      if (fromRows) {
        [...document.querySelectorAll('#rankingRows button[data-pick]')]
          .find(el => el.dataset.pick === pickId)?.focus();
      }
      return;
    }

    if (btn.dataset.detail) {
      openDetail(btn.dataset.detail, btn);
      return;
    }

    if (btn.id === 'inlineResetBtn') {
      resetFilters();
      return;
    }

    if (btn.id === 'btnBigThree') {
      const ids = BIG_THREE_IDS.filter(id => state.byId.has(id));
      if (ids.length) {
        state.selectedIds = ids;
        saveSettings();
        renderAll();
      }
      return;
    }

    if (btn.id === 'btnTopFour') {
      state.selectedIds = getAllRanked().slice(0, 4).map(a => a.id);
      saveSettings();
      renderAll();
      return;
    }

    if (btn.id === 'compareWeightToggle') {
      state.weightsOpen = !state.weightsOpen;
      renderAll();
      return;
    }

    if (btn.id === 'compareExportCsvBtn') {
      exportCsv();
    }
  });
}

async function init() {
  loadSettings();
  bindEvents();
  applyTheme();
  renderStaticChrome();
  $('statusBox').textContent = t().loading;

  try {
    const response = await fetch(new URL('./keyboards.json', import.meta.url));
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || !data.length) {
      throw new Error('Empty dataset');
    }
    state.apps = data;
    state.byId = new Map(data.map(a => [a.id, a]));
    reconcileSelection();
    state.loaded = true;
    $('statusBox').hidden = true;
    renderAll();
  } catch (err) {
    console.error('Failed to load keyboards.json:', err);
    const box = $('statusBox');
    box.hidden = false;
    box.classList.add('error');
    box.textContent = t().loadError;
  }
}

init();
