import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { playAccess, renderPlay } from "../../play-access.mjs";

const group = "https://groups.google.com/g/test";
const both = { version: 1, stable: "active", nightly: "active" };
const config = JSON.parse(readFileSync("play-status-v1.json"));
assert.equal(config.version, 1);
const fields = Object.fromEntries(["invite", "pending", "qr", "channel", "optin", "group", "store"]
  .map(k => [k, { removeAttribute(name) { delete this[name]; } }]));
const root = {
  dataset: {},
  querySelectorAll: selector => [fields[selector.slice(11, -1)]],
};
for (const channel of ["stable", "nightly"]) {
  assert.ok(["pending", "active", "off"].includes(config[channel]));
  assert.equal(!!playAccess(channel, config), config[channel] === "active");
  const id = "rocks.pkb.plektra.unsovereign" + (channel === "nightly" ? ".nightly" : "");
  root.dataset.channel = channel;
  const other = channel === "stable" ? "nightly" : "stable";
  const single = { ...both, [other]: "pending" };
  renderPlay(root, single);
  assert.equal(fields.group.href, "https://groups.google.com/g/plektra-early-access/about");
  assert.equal(fields.optin.href, "https://play.google.com/apps/testing/" + id);
  root.dataset.channel = other;
  renderPlay(root, single);
  assert.equal(fields.invite.hidden, true);
  assert.equal(fields.pending.hidden, false);
  for (const key of ["group", "optin", "store"]) assert.equal(fields[key].href, undefined);
  assert.equal(fields.qr.src, undefined);
  root.dataset.channel = channel;
  renderPlay(root, both, group);
  assert.equal(fields.invite.hidden, false);
  assert.equal(fields.pending.hidden, true);
  assert.equal(fields.optin.href, "https://play.google.com/apps/testing/" + id);
  assert.equal(fields.store.href, "https://play.google.com/store/apps/details?id=" + id);
  assert.equal(fields.group.href, group);
  assert.equal(fields.qr.src, "/plektra/assets/play-" + channel + ".svg");
  assert.ok(readFileSync("." + fields.qr.src, "utf8").includes("<svg"));
  for (const invalid of [null, {}, { ...both, version: 2 }, { ...both, [channel]: "off" },
    { ...both, [channel]: "pending" }, { ...both, [channel]: true }]) {
    renderPlay(root, invalid, group);
    assert.equal(fields.invite.hidden, true);
    assert.equal(fields.pending.hidden, false);
    assert.equal(fields.optin.href, undefined);
    assert.equal(fields.qr.src, undefined);
  }
  assert.equal(playAccess(channel, both, null), null);
}

// Channel switches on a live page must change all destinations together.
for (const channel of ["stable", "nightly", "stable"]) {
  const pkg = "rocks.pkb.plektra.unsovereign" + (channel === "nightly" ? ".nightly" : "");
  root.dataset.channel = channel;
  renderPlay(root, { ...both, group: "https://example.org/" });
  assert.equal(fields.group.href, "https://groups.google.com/g/plektra-early-access/about");
  assert.equal(fields.optin.href, "https://play.google.com/apps/testing/" + pkg);
  assert.equal(fields.store.href, "https://play.google.com/store/apps/details?id=" + pkg);
  assert.equal(fields.qr.src, "/plektra/assets/play-" + channel + ".svg");
  assert.equal(fields.channel.textContent, channel === "nightly" ? "Nightly" : "Stable");
  assert.equal(fields.pending.hidden, true);
  assert.equal(fields.invite.hidden, false);
  renderPlay(root, { ...both, [channel]: "off" });
  assert.equal(fields.invite.hidden, true);
  for (const key of ["group", "optin", "store"]) assert.equal(fields[key].href, undefined);
  assert.equal(fields.qr.src, undefined);
}

const page = readFileSync("index.html", "utf8");
const section = page.slice(page.indexOf('id="google-play"'), page.indexOf('<div class="both"'));
for (const key of ["group", "optin", "store", "qr", "channel", "invite", "pending"]) {
  assert.match(section, new RegExp("data-play-" + key + "(?:\\s|>)"));
}
assert.match(section, /App not available\?/);
assert.doesNotMatch(section, /<details|[·|]/);
assert.doesNotMatch(page, /\.reveal-on\s+\[data-reveal\]|--delay|data-reveal\], \.rule/);
assert.match(page, /\.reveal-on \.rule\.is-in/);
