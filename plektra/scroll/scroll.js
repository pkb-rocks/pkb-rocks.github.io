import { approach, clamp, contour, mix, release, releaseMs, smooth } from "./motion.mjs";

const sections = [
  ["Typing", "Keyboards & Devices", "Modifiers", "SYM and layers", "Input Languages"],
  ["Smart Features", "Smart Features", "Auto-correction", "Voice input"],
  ["Interface", "Keyboard Theme", "Appearance", "App language", "Keyboard bar", "Display geometry", "More Customization"],
  ["Utility", "Plektra QuickLauncher", "Nav Mode", "Enter key behaviour"],
  ["Advanced", "Advanced", "Accessibility"],
  ["About", "About", "Support the project", "Plektra"]
];
const icons = [
  "M3 5H21V19H3ZM7 9h.1M12 9h.1M17 9h.1M8 15h8",
  "M3 7h6m4 0h8M3 17h11m4 0h3M9 4v6h4V4ZM14 14v6h4v-6Z",
  "M3 8l9-5 9 5-9 5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18",
  "M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z",
  "M4 13l5 5 11-12M3 7l4 4 5-6",
  "M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v3"
];
const $ = id => document.getElementById(id);
const preview = $("preview"), rows = $("rows"), liquid = $("liquid");
const gradient = $("ink"), stops = gradient.children;
const slow = $("slow"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
const last = sections.length - 1;
const mode = () => document.querySelector("input[name=motion]:checked").value;
const speed = () => slow.checked ? 4 : 1;

function svg(parent, name, attributes = {}) {
  const item = document.createElementNS("http://www.w3.org/2000/svg", name);
  attrs(item, attributes);
  parent.append(item);
  return item;
}

function attrs(item, values) {
  for (const [k, v] of Object.entries(values)) item.setAttribute(k, v);
}

let icon = 0;
const items = sections.map(([title, ...names]) => {
  const heading = document.createElement("small");
  heading.textContent = title;
  rows.append(heading);
  for (const name of names) {
    const row = document.createElement("div");
    svg(svg(row, "svg", {viewBox: "0 0 24 24"}), "path", {d: icons[icon++ % icons.length]});
    row.append(name);
    rows.append(row);
  }
  const label = svg($("titles"), "text", {"dominant-baseline": "central", "font-size": 16});
  label.textContent = title;
  const pill = svg($("pills"), "rect");
  const dot = svg($("rail"), "circle", {r: 2.6, fill: "#657086"});
  return {label, pill, dot, heading};
});

let width, height, step, top, size;
let current = 2, position = current, pull = 0, pointer = null;
let transfer = null, play = null, frame = 0;

function resize() {
  width = preview.clientWidth;
  height = preview.clientHeight;
  top = Math.min(62, height * .098);
  step = (height - 2 * top) / last;
  size = clamp(step * .196, 12, 16);
  for (const item of items) {
    item.width = item.label.getComputedTextLength() / 16;
    item.offset = item.heading.offsetTop;
  }
  render();
}

function ink(t) {
  return `rgb(${mix(37,36,t)} ${mix(38,76,t)} ${mix(42,164,t)})`;
}

function render() {
  const {from, to, shape} = transfer ?? {};
  const p = Math.min(last - 1, Math.floor(position));
  const y = mix(items[p].offset, items[p + 1].offset, position - p);
  rows.style.transform = `translateY(${Math.min(135, height * .28) - y}px)`;
  const boxes = items.map(({label, pill, dot, width: em}, i) => {
    const strength = i === from ? shape.from : i === to ? shape.to : Number(i === current);
    const color = i === from ? shape.inkFrom : i === to ? shape.inkTo : Number(i === current);
    const weight = Math.exp(-(((i - position) / 2.1) ** 2));
    const scale = mix(.91 + .09 * weight, 1.36, strength);
    const font = size * scale;
    const h = font * 1.86, w = (em + 1.53) * font;
    const inset = Math.min(39 + (width * .20 + pull) * weight, width - w - 10);
    const x = width - inset - w / 2, y = top + i * step;
    attrs(label, {transform: `translate(${x} ${y}) scale(${font / 16})`,
      fill: color > .25 ? "#e5eeff" : "#c4c6ce", opacity: .8 + .2 * weight});
    attrs(pill, {x: x-w/2, y: y-h/2, width: w, height: h, rx: h/2, fill: ink(color)});
    attrs(dot, {cx: width-23, cy: y});
    return {x, y, w, h};
  });
  if (shape) {
    const a = boxes[from], b = boxes[to], sign = Math.sign(to - from);
    attrs(gradient, {y1: a.y + sign*a.h/2, y2: b.y - sign*b.h/2});
    // Keep the free tip the same colour as its source until contact.
    const tip = shape.end ? 1 - shape.end : shape.start;
    const edge = shape.linked ? .5 : clamp(tip, .001, .999);
    stops[1].setAttribute("offset", edge);
    const colors = [shape.inkFrom, 1, shape.inkTo];
    for (let i=0; i<3; i++) stops[i].setAttribute("stop-color", ink(colors[i]));
    liquid.setAttribute("d", contour(a, b, shape));
  } else {
    liquid.removeAttribute("d");
  }
  $("thumb").setAttribute("transform", `translate(${width-23} ${top + position*step})`);
  if (preview.getAttribute("aria-valuenow") !== String(current+1)) {
    attrs(preview, {"aria-valuenow": current+1, "aria-valuetext": sections[current][0]});
  }
}

// A new section stays at rest as the pointer catches up with its center.
// Only motion back towards the old one should start a reverse stretch.
let origin = current;
function move(next, now, animate) {
  position = clamp(next, 0, last);
  const target = Math.round(position);
  if (!animate) {
    origin = current = target;
    transfer = null;
  } else if (target !== current) {
    const from = current;
    current = target;
    origin = position;
    transfer = Math.abs(from-current) === 1
      ? {from, to: current, shape: release(0), start: now, duration: releaseMs * speed()}
      : null;
  } else {
    if ((origin-current) * (position-current) <= 0) origin = current;
    else if (Math.abs(position-current) < Math.abs(origin-current)) origin = position;
    const dir = Math.sign(position-origin);
    const distance = Math.abs(position-origin);
    if (dir && distance > .001) {
      const t = clamp(distance / Math.max(.001, Math.abs(current + dir*.5 - origin)));
      transfer = {from: current, to: current+dir, shape: approach(mode(), t)};
    } else if (transfer?.start === undefined) {
      transfer = null;
    }
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick(now) {
  frame = 0;
  if (play) {
    const t = clamp((now - play.start) / play.duration);
    const next = mix(play.from, play.to, smooth(t));
    if (play.settle) pull = play.pull * (1 - smooth(t));
    if (play.settle && transfer?.start !== undefined) position = next;
    else move(next, now, true);
    if (t >= 1) {
      if (play.settle) origin = current;
      play = null;
    }
  }
  if (transfer?.start !== undefined) {
    const t = clamp((now - transfer.start) / transfer.duration);
    if (t < 1) transfer.shape = release(t);
    else transfer = null;
  }
  render();
  if (play || transfer?.start !== undefined) schedule();
}

function go(to, replay = false) {
  if (pointer) return;
  to = clamp(to, 0, last);
  pull = 0;
  if (replay) move(2, 0, false);
  if (reduced.matches && !replay) {
    move(to, 0, false);
    play = null;
  } else {
    play = {from: position, to, start: performance.now(),
      duration: (replay ? 720 : 400 * Math.max(1, Math.abs(to-position))) * speed()};
  }
  render();
  schedule();
}

function replay() { go(1, true); }
$("replay").addEventListener("click", replay);
document.querySelector("fieldset").addEventListener("change", () => {
  if (!reduced.matches) replay();
});
preview.addEventListener("keydown", event => {
  const pending = play?.keyboard ? play.to : current;
  const targets = {ArrowUp: pending-1, ArrowDown: pending+1, Home: 0, End: last};
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  go(targets[event.key]);
  if (play) play.keyboard = true;
});

function at(event) {
  return clamp((event.clientY - preview.getBoundingClientRect().top - preview.clientTop - top) / step, 0, last);
}
preview.addEventListener("pointerdown", event => {
  if (pointer || event.button !== 0 || !event.isPrimary) return;
  preview.setPointerCapture(event.pointerId);
  play = null;
  pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false};
});

preview.addEventListener("pointermove", event => {
  if (pointer?.id !== event.pointerId) return;
  if (!pointer.dragging && Math.abs(event.clientY - pointer.y) < 3) return;
  pointer.dragging = true;
  pull = reduced.matches ? 0 : clamp(pointer.x-event.clientX, 0, width * .18);
  move(at(event), performance.now(), !reduced.matches);
  schedule();
});

function finish(event) {
  if (pointer?.id !== event.pointerId) return;
  const tap = !pointer.dragging && event.type === "pointerup";
  pointer = null;
  if (tap) return go(Math.round(at(event)));
  if (reduced.matches) {
    pull = 0;
    move(current, 0, false);
  } else play = {from: position, to: current, start: performance.now(), duration: 145 * speed(), settle: true, pull};
  schedule();
}
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) preview.addEventListener(name, finish);

new ResizeObserver(resize).observe(preview);
resize();
