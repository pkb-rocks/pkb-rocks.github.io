# PKB.rocks Pages

Organization site and Android App Links association for Plektra and Pastiera.

`/.well-known/assetlinks.json` contains the Stable and Nightly package IDs with
the certificate fingerprints from the 2026-09-05 signing ceremony. Pastiera
also retains its legacy certificate for update continuity.

## Plektra product page

`/` is the Plektra product page. Its Stable/Nightly switch changes the page
theme: Stable is light with the orange mark, Nightly is dark with the blue mark.

Permanent download links resolve the newest release through the GitHub API, so
new releases need no change here:

| Link | Target |
| --- | --- |
| `/plektra/download/stable/` | newest normal release, recommended APK without the Clicks accessibility service |
| `/plektra/download/nightly/` | newest `nightly/` pre-release, full APK |
| `?variant=full` | full APK with Clicks launcher-button remapping |
| `?variant=no-accessibility` | APK without the Clicks accessibility service |
| `?to=notes` | release page |
| `?to=checksums` | `SHA256SUMS` |

The screenshots under `plektra/assets/shots/` are generated from the Plektra
showcase slides. Render the showcase in the Plektra repository first, then run:

```sh
node tools/build-plektra-assets.mjs ../plektra
```

The custom domain is `pkb.rocks`. Its apex DNS records must point to GitHub
Pages before HTTPS and Android App Links verification can succeed.

## Release statistics

Fedora publishes YubiKey-signed bot updates with download snapshots, current APK download counts and star
history on the `stats` branch. The website reads those files directly; data
updates do not require rebuilding Pages. GitHub Actions tests the collector
scripts and no longer writes statistics. See [the data contract](docs/release-statistics.md)
and [Fedora operation](ops/fedora/README.md).

The product page uses its mobile contents strip and desktop side navigation.
Open Collective is linked prominently in the header. Screenshot versions in
`index.html` refresh when assets are rebuilt, so browsers request the updated
images. The Plektra README uses visual-only exports with its own headings.

## Android keyboard comparison

The static [Keyboard Atlas](https://pkb.rocks/keyboards/) lives in
`keyboards/`. The comparison is maintained by Plektra. It covers documented
features and does not measure typing accuracy, speed or market share.

- Update `keyboards/keyboards.json` with the exact app variant, source links
  and separate English and German descriptions. Each entry has a stable ID.
  Keep a dated snapshot in Git. For F-Droid, use the highest APK version code
  in the main index and check that build's permissions and anti-features.
- Use the feature codes in `keyboards/atlas.mjs`. Put supported criteria in
  `y`, explicit exclusions in `n` and confirmed unscored filters in `extra`.
  Leave anything unverified out of all three. A missing INTERNET permission
  alone does not establish that a delegated service stays offline.
- The six categories have three scored criteria each. Rank the whole snapshot
  before filtering. The score is a lower bound on documented feature coverage.
  Equal rounded scores share a place. Never convert missing data into a claim
  that an app lacks a feature.
- Run `node --test tools/test-keyboards.mjs`, check both locales, narrow and
  wide layouts, light and dark themes, selection, weights and CSV export.
  Update the snapshot date, counts and tests when the cohort changes.
