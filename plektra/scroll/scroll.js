import { clamp, contour, mix, pose, smooth } from "./motion.mjs?v=2";
import * as original from "./original.mjs";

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
let play = null, paused = null, frame = 0, classic = false;
let from = 2, to = 1, progress = 0;
const scrub = $("scrub");
const steps = Number(scrub.max);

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

function drawPill(rect, {x, y, w, h}) {
  attrs(rect, {x: x-w/2, y: y-h/2, width: w, height: h, rx: h/2});
}

function ink(t) {
  if (classic) return `rgb(${mix(37,36,t)} ${mix(38,76,t)} ${mix(42,164,t)})`;
  return `rgb(${mix(36, 39, t)} ${mix(40, 87, t)} ${mix(51, 191, t)})`;
}

function render() {
  const shape = classic ? originalPose(mode(), progress) : pose(mode(), progress);
  const p = Math.min(last - 1, Math.floor(position));
  const y = mix(items[p].offset, items[p + 1].offset, position - p);
  rows.style.transform = `translateY(${Math.min(135, height * .28) - y}px)`;
  const boxes = items.map(({label, pill, dot, width: em}, i) => {
    const strength = i === from ? shape.from : i === to ? shape.to : Number(i === current);
    const color = i === from ? shape.inkFrom : i === to ? shape.inkTo : Number(i === current);
    const weight = Math.exp(-(((i - position) / 2.1) ** 2));
    const scale = mix(.91 + .09 * weight, 1.36, strength);
    const font = size * scale;
    const impact = i === to && !classic ? shape.impact : 0;
    const h = font * 1.86 * (1 - impact * .5), w = (em + 1.53) * font * (1 + impact);
    const inset = Math.min(39 + (width * .20 + pull) * weight, width - w - 10);
    const x = width - inset - w / 2, y = top + i * step;
    attrs(label, {transform: `translate(${x} ${y}) scale(${font / 16})`,
      fill: classic ? (color > .25 ? "#e5eeff" : "#c4c6ce") : "#eef5ff",
      opacity: classic ? .8 + .2 * weight : .72 + .11 * weight + .17 * color});
    drawPill(pill, {x, y, w, h});
    pill.setAttribute("fill", ink(color));
    attrs(dot, {cx: width-23, cy: y});
    return {x, y, w, h};
  });
  const source = boxes[from], target = boxes[to];
  const phase = shape.p ?? 0;
  const glow = shape.light ?? 0;
  attrs($("halo"), {
    cx: mix(source.x, target.x, phase), cy: mix(source.y, target.y, phase),
    rx: mix(source.w, target.w, phase) * .94, ry: step * (.68 + glow * .32),
    opacity: classic ? 0 : .26 + .34 * glow
  });
  const sign = Math.sign(to - from);
  attrs(gradient, {y1: source.y + sign*source.h/2, y2: target.y - sign*target.h/2});
  const moving = progress > 0 && progress < 1;
  $("fluid").setAttribute("visibility", moving && !classic ? "visible" : "hidden");
  $("glint").setAttribute("opacity", "0");
  $("original").removeAttribute("d");
  if (moving && classic) {
    const tip = shape.end ? 1 - shape.end : shape.start;
    stops[1].setAttribute("offset", shape.linked ? .5 : clamp(tip, .001, .999));
    [shape.inkFrom, 1, shape.inkTo].forEach((value, i) => stops[i].setAttribute("stop-color", ink(value)));
    $("original").setAttribute("d", original.contour(source, target, shape));
  } else if (moving) {
    const band = .12 + .76 * smooth(phase);
    const intensity = shape.mode === "E" ? 42 : 77;
    stops[0].setAttribute("stop-color", ink(shape.inkFrom));
    attrs(stops[1], {offset: band, "stop-color": `rgb(49 ${104+intensity*glow} 255)`});
    stops[2].setAttribute("stop-color", ink(shape.inkTo));
    // Only the two moving surfaces participate in the alpha blend. Keep
    // lettering, static pills and the track outside the filtered layer.
    const {body = "", other = "", ribbon = "", width = 0, offset = 0, glint = 0} = contour(source, target, shape);
    drawPill($("base"), source);
    drawPill($("destination"), target);
    // At short viewport heights the gap is much smaller than the labels.
    // Keep the thread and the free drop above the opacity cutoff.
    const gap = step - (source.h + target.h) / 2;
    $("blur").setAttribute("stdDeviation", Math.max(.45, Math.min(3.6, step * .045, gap * .074)));
    liquid.setAttribute("d", body);
    $("counter").setAttribute("d", other);
    attrs($("ribbon"), {d: ribbon, "stroke-width": width, "stroke-dashoffset": offset});
    if (glint) attrs($("glint"), {d: body, opacity: glint * .5});
  }
  updateControls();
  $("thumb").setAttribute("transform", `translate(${width-23} ${top + position*step})`);
  if (preview.getAttribute("aria-valuenow") !== String(current+1)) {
    attrs(preview, {"aria-valuenow": current+1, "aria-valuetext": sections[current][0]});
  }
}

// In the original recording the thumb takes 720 ms and the release runs
// for 165 ms from the midpoint. Invert smoothstep to recover its clock from
// distance. Both sets are now seekable at any point in either direction.
function originalPose(variant, p) {
  if (p < .5) return original.approach(variant, p * 2);
  const elapsed = Math.sin(Math.asin(2 * p - 1) / 3) * 720;
  return original.release(clamp(elapsed / original.releaseMs));
}

function updateControls() {
  const index = Math.round(progress * steps);
  scrub.value = index;
  scrub.style.setProperty("--filled", (index / steps * 100) + "%");
  scrub.setAttribute("aria-valuetext", `Step ${index} of ${steps}`);
  $("frame").textContent = `${index} / ${steps}`;
  const prev = $("prev"), next = $("next");
  if ((progress <= 0 && document.activeElement === prev) ||
      (progress >= 1 && document.activeElement === next)) scrub.focus({preventScroll: true});
  prev.disabled = progress <= 0;
  next.disabled = progress >= 1;
  $("playLabel").textContent = play ? "Pause" : progress >= 1 ? "Replay" : "Play";
  $("playIcon").setAttribute("d", play ? "M5 4h5v16H5ZM14 4h5v16h-5Z" : "M6 3.8 20 12 6 20.2Z");
}

// Retain the same pair when reversing inside an interval. The midpoint
// changes the announced section only. It never schedules a second animation.
function move(value) {
  const next = clamp(value, 0, last);
  if (next < Math.min(from, to) || next > Math.max(from, to)) {
    const dir = Math.sign(next - position);
    to = dir > 0 ? Math.ceil(next) : Math.floor(next);
    from = to - dir;
  }
  position = next;
  current = Math.round(position);
  progress = Math.abs(position - from);
}

function seek(t) {
  play = paused = null;
  move(mix(from, to, clamp(t)));
  render();
}

function stepFrame(direction) {
  seek((Math.round(progress * steps) + direction) / steps);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick(now) {
  frame = 0;
  if (play) {
    const elapsed = Math.max(0, now - play.time);
    play.time = now;
    play.clock = Math.min(1, play.clock + elapsed / (speed() * play.duration));
    move(mix(play.from, play.to, smooth(play.clock)));
    if (play.clock >= 1) play = null;
  }
  render();
  if (play) schedule();
}

function go(target, keyboard = false) {
  if (pointer) return;
  target = clamp(target, 0, last);
  play = paused = null;
  pull = 0;
  if (reduced.matches || target === position) {
    move(target);
  } else {
    // A new tap or keypress launches from the settled section. Dragging
    // and scrubbing, in contrast, must retrace the same shape exactly.
    if (Number.isInteger(position)) {
      from = position;
      to = from + Math.sign(target - from);
      progress = 0;
    }
    play = {from: position, to: target, keyboard, clock: 0, time: performance.now(),
      duration: 400 * Math.max(.45, Math.abs(target-position))};
  }
  render();
  if (play) schedule();
}

function pause() {
  if (play) {
    paused = play;
    play = null;
    render();
  }
}

function playPause() {
  if (pointer) return;
  if (play) return pause();
  if (paused) {
    play = paused;
    paused = null;
    play.time = performance.now();
  } else {
    if (progress === 1) move(from);
    // Resume at the exact phase last set by the finger or step buttons.
    const clock = .5 + Math.sin(Math.asin(2 * progress - 1) / 3);
    play = {from, to, clock, time: performance.now(), duration: 720};
  }
  render();
  schedule();
}

$("replay").addEventListener("click", playPause);
scrub.addEventListener("pointerdown", pause);
scrub.addEventListener("input", () => seek(Number(scrub.value) / steps));
$("prev").addEventListener("click", () => stepFrame(-1));
$("next").addEventListener("click", () => stepFrame(1));

function compare() {
  // Changing the design keeps the exact pose, including both endpoints.
  play = paused = null;
  render();
}

function edition(useOriginal) {
  if (classic === useOriginal) return;
  classic = useOriginal;
  $("old").setAttribute("aria-pressed", String(classic));
  $("new").setAttribute("aria-pressed", String(!classic));
  if (classic && !originalModes.includes(mode())) document.querySelector("input[value=C]").checked = true;
  for (const input of document.querySelectorAll("input[name=motion]")) {
    input.disabled = classic && !originalModes.includes(input.value);
    input.closest("label").hidden = input.disabled;
  }
  compare();
}
const originalModes = ["A", "B", "C", "D"];
$("old").addEventListener("click", () => edition(true));
$("new").addEventListener("click", () => edition(false));
document.querySelector("fieldset").addEventListener("change", compare);

preview.addEventListener("keydown", event => {
  const pending = play?.keyboard ? play.to : current;
  const targets = {ArrowUp: pending-1, ArrowDown: pending+1, Home: 0, End: last};
  if (Object.hasOwn(targets, event.key)) go(targets[event.key], true);
  else if (event.key === "ArrowLeft") stepFrame(-1);
  else if (event.key === "ArrowRight") stepFrame(1);
  else if (event.key === " ") playPause();
  else return;
  event.preventDefault();
});

function at(event) {
  return clamp((event.clientY - preview.getBoundingClientRect().top - preview.clientTop - top) / step, 0, last);
}
preview.addEventListener("pointerdown", event => {
  if (pointer || event.button !== 0 || !event.isPrimary) return;
  preview.setPointerCapture(event.pointerId);
  pointer = {id: event.pointerId, x: event.clientX, y: event.clientY,
    start: position, pull, dragging: false, paused: Boolean(play)};
  pause();
});

preview.addEventListener("pointermove", event => {
  if (pointer?.id !== event.pointerId) return;
  const dy = event.clientY - pointer.y;
  if (!pointer.dragging && Math.abs(dy) < .5) return;
  pointer.dragging = true;
  paused = null;
  pull = reduced.matches ? 0 : clamp(pointer.pull + pointer.x-event.clientX, 0, width * .18);
  // This is direct manipulation even when automatic motion is reduced.
  move(pointer.start + dy/step);
  schedule();
});

function finish(event) {
  if (pointer?.id !== event.pointerId) return;
  const tap = !pointer.dragging && !pointer.paused && event.type === "pointerup";
  pointer = null;
  if (tap && Math.abs(at(event) - position) > .25) go(Math.round(at(event)));
  else schedule();
}
for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) preview.addEventListener(name, finish);

new ResizeObserver(resize).observe(preview);
resize();
