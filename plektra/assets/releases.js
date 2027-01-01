// Release lookup for the Plektra pages.
// Stable: newest normal GitHub release. Nightly: newest pre-release on the nightly/ tag line.
// Release assets are named Plektra-VERSION-full.apk and Plektra-VERSION-no-accessibility.apk.

export const REPO = "pkb-rocks/plektra";
export const RELEASES_URL = `https://github.com/${REPO}/releases`;

export const CHANNELS = {
  stable: {
    name: "Plektra",
    fallbackUrl: `${RELEASES_URL}/latest`,
    matches: (release) => !release.prerelease,
  },
  nightly: {
    name: "Plektra Nightly",
    fallbackUrl: RELEASES_URL,
    matches: (release) => release.prerelease && release.tag_name.startsWith("nightly/"),
  },
};

export const VARIANTS = {
  full: "-full.apk",
  "no-accessibility": "-no-accessibility.apk",
};

// Share each request across both cards. Busy Nightly periods can push
// the most recent Stable release onto a later page.
const pages = new Map();
const pageSize = 50;

function releasePage(page) {
  if (!pages.has(page)) {
    const url = new URL(`https://api.github.com/repos/${REPO}/releases`);
    url.searchParams.set("per_page", pageSize);
    if (page > 1) url.searchParams.set("page", page);
    pages.set(page, fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    }).then(response => {
      if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
      return response.json();
    }));
  }
  return pages.get(page);
}

export async function latestRelease(channel) {
  for (let page = 1; ; page++) {
    const releases = await releasePage(page);
    const match = releases.find(release => !release.draft && CHANNELS[channel].matches(release));
    if (match || releases.length < pageSize) return match ?? null;
  }
}

export function findAsset(release, variant = "full") {
  const suffix = VARIANTS[variant] ?? VARIANTS.full;
  return release.assets.find((asset) => asset.name.endsWith(suffix)) ?? null;
}

export function findChecksums(release) {
  return release.assets.find((asset) => asset.name === "SHA256SUMS") ?? null;
}

export function versionOf(release) {
  return release.tag_name.replace(/^nightly\//, "").replace(/^v/, "");
}

export function formatDate(iso) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}
