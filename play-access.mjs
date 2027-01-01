// Invitations stay hidden until membership and the complete download path have been verified.
const group = null;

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
  let status;
  const render = () => renderPlay(root, status);
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-channel"] });
  render();
  if (group) {
    fetch("/play-status-v1.json", { cache: "no-store", credentials: "omit", redirect: "error" })
      .then(response => response.ok ? response.json() : null)
      .then(result => { status = result; render(); })
      .catch(() => {});
  }
}
