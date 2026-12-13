export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export const mix = (a, b, t) => a + (b - a) * t;
export function smooth(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
const ramp = (start, end, t) => smooth((t - start) / (end - start));

// Every point on the swipe maps to a pose. No timer owns the handoff.
const motions = {
  // join and split mark the ends of the fully connected phase.
  A: { join: .42, split: .61, meet: .66, radius: .225 },
  B: { join: .25, split: .65, meet: .50, radius: .35 },
  C: { join: .34, split: .56, meet: 1,   radius: .32 },
  D: { join: .22, split: .69, radius: .102 },
  E: { join: .39, split: .56, radius: .42 },
  F: { join: .35, split: .61, radius: .24 }
};

export function pose(mode, p) {
  const {join, split} = motions[mode];
  // The travelling pulse, rather than the leading thread, activates D.
  const arrival = mode === "D" ? .43 : join;
  const landing = Math.sin(Math.PI * ramp(.69, 1, p));
  return {
    mode, p,
    from: 1 - ramp(.32, .85, p),
    to: ramp(arrival - .045, .84, p) + .048 * landing,
    inkFrom: 1 - ramp(split - .20, .87, p),
    inkTo: ramp(arrival - .13, .66, p),
    light: Math.sin(Math.PI * p) ** 2,
    impact: (mode === "E" ? .052 : .035) * Math.sin(Math.PI * ramp(.61, .87, p))
  };
}

function flat(box) {
  return Math.max(0, (box.w - box.h) / 2);
}

// Keep both shoulders equally wide about the neck. Each end is a pair of
// quarter ellipses, even while the two halves overlap in the liquid layer.
function arm(box, base, cx, tip, half) {
  const length = Math.abs(tip - base);
  if (length < .01) return "";
  const room = Math.max(0, flat(box) - half);
  cx = clamp(cx, box.x - room, box.x + room);
  const radius = Math.min(half * 1.14, length * .82);
  const end = tip - Math.sign(tip-base) * radius;
  const tangent = mix(base, end, .31);
  const reach = Math.min(flat(box) - Math.abs(cx-box.x), half + length * .88 + 3);
  const left = cx - reach, right = cx + reach;
  const l = cx - half, r = cx + half;
  const k = .552285;
  const back = base - Math.sign(tip-base);
  return `M${left} ${base}
    C${mix(left, l, .7)} ${base} ${l} ${tangent} ${l} ${end}
    C${l} ${mix(end, tip, k)} ${cx-half*k} ${tip} ${cx} ${tip}
    C${cx+half*k} ${tip} ${r} ${mix(end, tip, k)} ${r} ${end}
    C${r} ${tangent} ${mix(right, r, .7)} ${base} ${right} ${base}
    V${back} H${left}Z`;
}

// The front is blunt and the rear follows the fluid still attached to
// the label. Stretch conserves the approximate area of the travelling mass.
function drop(x, cy, dir, r, stretch, tail, lean) {
  const w = r / Math.sqrt(stretch), h = dir * r * stretch;
  const front = cy + h, back = cy - h * (1 + tail);
  const nose = x + lean, rear = x - lean;
  const tip = w * (.56 - .53 * tail);
  const tangent = cy - h * (.55 - .34 * tail);
  return `M${nose} ${front}
    C${nose-w*.57} ${front} ${x-w} ${cy+h*.51} ${x-w} ${cy}
    C${x-w} ${tangent} ${rear-tip} ${back} ${rear} ${back}
    C${rear+tip} ${back} ${x+w} ${tangent} ${x+w} ${cy}
    C${x+w} ${cy+h*.51} ${nose+w*.57} ${front} ${nose} ${front}Z`;
}

function droplet(a, b, y, z, p, radius) {
  const gap = Math.abs(z-y), dir = Math.sign(z-y);
  const r = Math.min(radius, gap * .193);
  // Once the nose lands the surface draws in the rest of the drop.
  const travel = mix(ramp(.01, .95, p), 1, ramp(.565, .74, p));
  const flight = ramp(.24, .73, p);
  const lift = Math.sin(Math.PI * flight);
  const launch = Math.sin(Math.PI * ramp(.08, .50, p));
  const impact = Math.sin(Math.PI * ramp(.52, .81, p));
  const origin = a.x + clamp(b.x-a.x, -flat(a)*.38, flat(a)*.38);
  const x = mix(origin, b.x, flight) - Math.min(14, gap*.18) * lift ** 2;
  const cy = mix(y - dir*r, z + dir*r, travel);
  const stretch = .93 + .25*launch + .18*lift - .12*impact;
  const lean = clamp((b.x-origin)/gap, -.35, .35) * lift * r;
  const bead = drop(x, cy, dir, r, stretch, .74*launch, lean);
  // A neck follows the back of the drop, narrows, then snaps back.
  const recoil = ramp(.31, .445, p);
  const stem = Math.max(0, (cy-y)*dir - .36*r) * (1-recoil);
  const stemX = clamp(x-lean, a.x-flat(a)*.67, a.x+flat(a)*.67);
  return {
    body: bead, other: arm(a, y, stemX, y + dir*stem, r*(.57-.4*recoil)),
    glint: ramp(.29, .44, p) * (1-ramp(.54, .65, p))
  };
}

function thread(a, b, y, z, p, r, join, split) {
  const x = mix(a.x, b.x, .44);
  const front = ramp(0, join, p);
  const back = ramp(split, 1, p);
  const pulse = ramp(.06, .83, p);
  const t = clamp(pulse, back, front);
  const radius = r * (1.35 + 1.35 * Math.sin(Math.PI * pulse)) * Math.sqrt(front-back);
  const free = p < join ? front : back;
  const tip = 1.7 * r * Math.sin(Math.PI * free);
  return {
    body: drop(x, mix(y, z, t), Math.sign(z-y), radius, 1.10, .03, 0),
    other: tip > 0 ? drop(x, mix(y, z, free), Math.sign(z-y), tip, 1, 0, 0) : "",
    ribbon: `M${x} ${mix(y,z,back)}V${mix(y,z,front)}`, width: 2*r*ramp(0, .35, front-back)
  };
}

function ribbon(a, b, y, z, p, r, join, split) {
  const gap = z - y, dir = Math.sign(gap);
  const offset = Math.min(Math.abs(gap)*.38, flat(a)*.56, flat(b)*.56);
  // Direction comes from the swipe. The centres of a short and long label
  // can trade places while scaling, which must never flip the curve.
  const side = -dir;
  const x1 = a.x + side*offset, x2 = b.x - side*offset;
  // Reveal and retract a single S along its arc length. The endpoints
  // stay inside their pills and have vertical tangents in both directions.
  const bend = .63 * gap;
  const path = `M${x1} ${y-dir*r}C${x1} ${y+bend} ${x2} ${z-bend} ${x2} ${z+dir*r}`;
  return {ribbon: path, width: 2*r, offset: 1 - ramp(0, join, p) - ramp(split, .91, p)};
}

export function contour(a, b, shape) {
  const {mode, p} = shape;
  const {join, split, meet, radius} = motions[mode];
  const dir = Math.sign(b.y - a.y);
  const y = a.y + dir * a.h / 2, z = b.y - dir * b.h / 2;
  const gap = Math.abs(z-y);
  if ((z-y)*dir < 1 || p <= 0 || p >= 1) return {};
  const r = Math.min(a.h, b.h, gap*.82) * radius;
  if (mode === "E") return droplet(a, b, y, z, p, r);
  if (mode === "D") return thread(a, b, y, z, p, r, join, split);
  if (mode === "F") return ribbon(a, b, y, z, p, r, join, split);

  const low = Math.max(a.x-flat(a), b.x-flat(b));
  const high = Math.min(a.x+flat(a), b.x+flat(b));
  const margin = Math.min((high-low)/2, r + gap*.26);
  const joint = clamp((a.x+b.x)/2, low + margin, high - margin);
  const enter = ramp(0, join, p), exit = ramp(split - .02, 1, p);
  const travel = ramp(join, split, p);
  const middle = mix(meet, 0, travel);
  const sway = Math.sin(Math.PI * travel);
  const pinch = ramp(split - .065, split + .09, p);
  const neck = r * (mode === "B" ? 1.12 - .36*sway : 1 + .1*sway) * (1 - .34*pinch);
  // Retain a fillet at the source while the neck thins. For C, form the
  // receiving shoulder as soon as the round leading edge touches it.
  const head = (middle * gap + neck * (1 + .45*travel)) * enter
    * (1 - ramp(split, split + .12, p));
  const contact = meet === 1 ? ramp(0, .8*neck, (gap+neck)*enter - gap)
    : ramp(mode === "A" ? .19 : .04, join, p);
  const tail = ((1 - middle) * gap + neck) * (1 - exit) * contact;
  const bend = mode === "B" ? Math.min(8, gap*.13) * Math.sin(2*Math.PI*travel) : 0;
  const axis = mix(mix(a.x, joint + bend, enter), b.x, exit);
  return {
    body: arm(a, y, axis, y + dir * head, neck),
    other: arm(b, z, axis, z - dir * tail, neck)
  };
}
