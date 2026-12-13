export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export const mix = (a, b, t) => a + (b - a) * t;
export function smooth(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}

// The first half-step belongs to the finger. Once the selection changes,
// the tail retracts on its own, even if the pointer stops at the boundary.
export const releaseMs = 165;
export function approach(mode, progress) {
  const contact = { A: .84, B: .46, C: .66, D: 0 }[mode];
  const t = smooth(progress);
  const reach = contact ? smooth(progress / contact) : 1;
  const join = contact ? smooth((progress - contact) / (1 - contact)) : t;
  const split = { A: .68, B: .5, C: 1, D: .5 }[mode];
  const both = mode === "A" || mode === "B";
  const opening = mode === "B" ? Math.sin(Math.PI * join) : 0;
  const width = mode === "D" ? t : Math.sqrt(join) + opening * .94;
  return {
    linked: progress >= contact && progress > 0,
    start: split * reach, end: (1 - split) * reach, reach,
    waist: mix(split, .55, join), width, thread: mode === "D",
    from: 1 - .41 * join, to: .59 * t,
    inkFrom: 1 - .32 * join, inkTo: both ? .45 * reach + .55 * join : join
  };
}

export function release(progress) {
  const pinch = smooth(progress / .34);
  const pull = smooth((progress - .34) / .66);
  return {
    linked: progress < .34,
    start: 0, end: 1 - pull, reach: 1 - pull,
    waist: .55 * (1 - pinch), width: 1 - pinch,
    from: .59 * (1 - smooth(progress / .65)), to: .59 + .41 * pinch,
    inkFrom: .68 * (1 - smooth(progress / .65)), inkTo: 1
  };
}

// Curve endpoints lie on the flat part of each pill. The controls there
// are horizontal, and both sides of the neck share a vertical tangent.
export function contour(a, b, shape) {
  const dir = Math.sign(b.y - a.y);
  const y = a.y + dir * a.h / 2;
  const z = b.y - dir * b.h / 2;
  const gap = z - y;
  if (gap * dir < 1) return "";
  const ar = (a.w - a.h) / 2;
  const br = (b.w - b.h) / 2;
  const center = (a.x + b.x) / 2;
  const joint = mix(clamp(center, a.x - ar * .6, a.x + ar * .6),
                    clamp(center, b.x - br * .6, b.x + br * .6), .5);

  function tip(x, r, base, height, length) {
    if (length <= 0) return "";
    const tx = mix(x, joint, shape.reach);
    const ty = base + height * length;
    // Both tips meet at the same x, even for labels of very different widths.
    const round = 1 - smooth((shape.reach - .94) / .06);
    const spread = Math.min(r * .44, Math.abs(height) * (.28 - .18 * length)) * round;
    const left = x - r, right = x + r;
    return `M${left} ${base}
      C${mix(left, tx, .7)} ${base} ${tx-spread} ${ty} ${tx} ${ty}
      C${tx+spread} ${ty} ${mix(right, tx, .7)} ${base} ${right} ${base}
      v${-Math.sign(height)} H${left}Z`;
  }

  if (!shape.linked) {
    return tip(a.x, ar, y, gap, shape.start) + tip(b.x, br, z, -gap, shape.end);
  }

  const mid = y + gap * shape.waist;
  const w = Math.min(a.h * .26, b.h * .26, ar * .43, br * .43, Math.abs(gap) * .17) * shape.width;
  const left = joint - w, right = joint + w;
  const al = a.x - ar, bl = b.x - br, ax = a.x + ar, bx = b.x + br;
  const curve = shape.thread ? .32 * smooth(shape.width) : 1 - .68 * smooth(shape.width * 2);
  const top = mix(y, mid, curve), bottom = mix(z, mid, curve);
  const shoulder = shape.thread ? mix(1, .74, shape.width) : .74;
  return `M${al} ${y}
    C${mix(al, left, shoulder)} ${y} ${left} ${top} ${left} ${mid}
    C${left} ${bottom} ${mix(bl, left, shoulder)} ${z} ${bl} ${z}
    v${dir} H${bx} V${z}
    C${mix(bx, right, shoulder)} ${z} ${right} ${bottom} ${right} ${mid}
    C${right} ${top} ${mix(ax, right, shoulder)} ${y} ${ax} ${y}
    v${-dir} H${al}Z`;
}
