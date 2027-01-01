// The public status file controls each channel independently. Destinations stay local.
const group = "https://groups.google.com/g/plektra-early-access/about";

export function playAccess(channel, status, groupUrl = group) {
  if (channel !== "nightly" && channel !== "stable") return null;
  if (status?.version !== 1 || status[channel] !== "active" || !groupUrl) return null;
  const nightly = channel === "nightly";
  const id = "rocks.pkb.plektra.unsovereign" + (nightly ? ".nightly" : "");
  return {
    channel: nightly ? "Nightly" : "Stable",
    group: groupUrl,
    optin: "https://play.google.com/apps/testing/" + id,
    store: "https://play.google.com/store/apps/details?id=" + id,
    qr: "/plektra/assets/play-" + channel + ".svg",
  };
}

export function renderPlay(root, status, groupUrl = group) {
  const links = playAccess(root.dataset.channel, status, groupUrl);
  const elements = name => root.querySelectorAll("[data-play-" + name + "]");
  for (const name of ["group", "optin", "store"]) {
    for (const link of elements(name)) {
      if (links) link.href = links[name];
      else link.removeAttribute("href");
    }
  }
  for (const img of elements("qr")) {
    if (links) img.src = links.qr;
    else img.removeAttribute("src");
  }
  for (const label of elements("channel")) {
    label.textContent = root.dataset.channel === "nightly" ? "Nightly" : "Stable";
  }
  for (const el of elements("invite")) el.hidden = !links;
  for (const el of elements("pending")) el.hidden = !!links;
}

if (typeof document !== "undefined") {
  const root = document.documentElement;
  // Keep the disabled message out of the loading state. A failed request
  // shows the fallback and leaves every enrolment link disabled.
  let status;
  const render = () => {
    if (status !== undefined) renderPlay(root, status);
  };
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-channel"] });
  for (const element of root.querySelectorAll("[data-play-pending]")) element.hidden = true;
  fetch("/play-status-v1.json", {
    cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout?.(10000),
  })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null)
    .then(result => { status = result; render(); });
}
