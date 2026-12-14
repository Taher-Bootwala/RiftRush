var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target2, all) => {
  for (var name in all)
    __defProp(target2, name, { get: all[name], enumerable: !0 });
};

// public/game/shop.mjs
function equip(state, kind, i, confirmed = !1) {
  let item = catalog[kind]?.[i];
  if (!item) return !1;
  let bag = state.owned[kind];
  if (!bag.includes(i)) {
    if (!confirmed || state.points < item.price) return !1;
    state.points -= item.price, bag.push(i);
  }
  return state[kind] = i, !0;
}
function credit(state, kills, previous) {
  let earned = Math.max(0, kills - previous) * 10;
  return state.points += earned, earned;
}
var maps, outfits, blasters, catalog, init_shop = __esm({
  "public/game/shop.mjs"() {
    "use strict";
    maps = [
      { name: "Wild Isles", about: "Temple ruins, jungle clearings and four island gates.", r: 32, tone: 9096770, labels: ["Sun Temple", "Bloom Grove", "Ember Peak", "Moon Garden", "Jade Falls"] },
      { name: "Frostfall", about: "Sprint 25% faster on the blue ice lanes through the pines.", r: 36, tone: 14086655, labels: ["Ice Basin", "North Star", "Glacier", "Pine Ridge", "Snowcap"] },
      { name: "Cinder Rift", about: "A tight volcanic arena with four extra bridges around the rim.", r: 26, tone: 8410224, labels: ["Caldera", "Ashfang", "Sun Forge", "Basalt", "Magma Bay"] }
    ], outfits = [
      ["Sunset", 0, 0],
      ["Nebula", 50, 229],
      ["Lagoon", 30, 146],
      ["Petal", 60, 315],
      ["Glacier", 80, 195],
      ["Solar", 120, 23],
      ["Phantom", 90, 194],
      ["Inferno", 100, -19]
    ].map(([name, price, hue]) => ({ name, price, hue })), blasters = [
      { name: "Pulse", price: 0, tone: 2751231, rate: 0.285, damage: 21, count: 1, life: 1, desc: "Balanced crystal bolts" },
      { name: "Prism", price: 60, tone: 16673002, rate: 0.54, damage: 17, count: 3, life: 0.58, desc: "Three bolts in a fan" },
      { name: "Volt", price: 100, tone: 16768034, rate: 0.145, damage: 11, count: 1, life: 0.78, desc: "Rapid electric pulses" },
      { name: "Comet", price: 150, tone: 16734499, rate: 0.74, damage: 52, count: 1, life: 1.19, desc: "Heavy star orbs" }
    ], catalog = { skin: outfits, gun: blasters };
  }
});

// public/game/sim.mjs
function terrain(x, z) {
  return 0.54 * Math.sin(0.18 * x) * Math.cos(0.15 * z) + 0.42 * Math.cos(0.26 * z + 0.07 * x) + 0.22 * Math.sin(x * 0.4 + z * 0.28);
}
function region(x, z) {
  if (x * x + z * z < islands[0][2] ** 2) return 0;
  if (Math.abs(x) < 4.1 && Math.abs(z) < 54) return z < 0 ? 1 : 3;
  if (Math.abs(z) < 4.1 && Math.abs(x) < 54) return x < 0 ? 4 : 2;
  for (let i = 1; i < 5; i++) {
    let [a, b, r] = islands[i];
    if ((x - a) ** 2 + (z - b) ** 2 < r * r) return i;
  }
  return mapId === 2 && Math.abs(Math.abs(x) + Math.abs(z) - 54) < 4.6 && Math.max(Math.abs(x), Math.abs(z)) <= 54 ? x > 0 ? 2 : 4 : -1;
}
function setMap(id) {
  if (id = maps[id] ? Number(id) : 0, id === mapId) return;
  mapId = id;
  let map = maps[id];
  islands.forEach((row, i) => {
    row[3] = map.labels[i], row[4] = id === 0 ? original[i][4] : id === 1 ? [14086655, 13163775, 10219258, 12895231, 14810367][i] : [8410224, 12213065, 11293265, 11565155, 9658761][i];
  }), islands[0][2] = map.r, blocks.length = loot.length = 0;
  let scenery = [
    [[5, 5, 1, 4.6, "arch"], [11, -4, 1.35, 2.8, "pillar"], [18, 8, 2.1, 2.4, "rock"], [14, 18, 1.15, 5.4, "pillar"], [6, 25, 0.68, 5.9, "palm"], [23, 14, 0.72, 5.4, "palm"], [21, -19, 1.85, 2.1, "rock"], [26, -7, 0.65, 5.8, "palm"]],
    [[7, 4, 1.5, 4, "rock"], [6, -13, 0.73, 6, "palm"], [14, -4, 1.83, 4.6, "rock"], [17, 13, 0.9, 7, "palm"], [17, 16, 0.8, 6, "palm"], [25, -6, 1.4, 3, "rock"], [30, 6, 0.8, 7, "palm"], [25, 16, 0.9, 6, "palm"], [24, -17, 0.9, 7, "palm"], [18, -24, 2, 3.5, "rock"]],
    [[4, 7, 1.1, 3, "pillar"], [11, 3, 1, 3.8, "pillar"], [16, -6, 1.64, 3.8, "rock"], [15, 13, 0.95, 7, "palm"], [22, 6, 1.45, 4.5, "rock"], [8, -20, 0.94, 5.4, "palm"]]
  ][id];
  for (let i = 0; i < 4; i++) {
    let rot = (x, z) => [{ x, z }, { x: -z, z: x }, { x: -x, z: -z }, { x: z, z: -x }][i];
    for (let [x, z, r, h, k] of [...scenery, [47, -6, 0.75, 5.6, "palm"], [54, 6, 1.6, 3.4, "pillar"], [59, -8, 1.7, 2.5, "rock"], [63, 6, 0.76, 6.6, "palm"], [50, 10, 0.6, 5.5, "palm"]])
      blocks.push({ ...rot(x, z), r, h, k });
    for (let [x, z, type] of [[8, 0, 0], [13, 10, 1], [19, 0, 0], [19, -11, 0], [45, 0, 1], [54, -4, 0], [58, 3, 0]])
      loot.push({ ...rot(x, z), type });
  }
  if (id === 2) for (let x of [-27, 27]) for (let z of [-27, 27]) loot.push({ x, z, type: 1 });
}
function pace(p) {
  return mapId === 1 && Math.min(Math.abs(p.x), Math.abs(p.z)) < 2.7 ? 1.25 : 1;
}
function good(x, z, h) {
  return region(x, z) >= 0 && !blocked(x, z, 0.52, h);
}
function slide(p, x, z) {
  let a = p.x + x, b = p.z + z;
  if (good(a, b, p.y)) {
    p.x = a, p.z = b;
    return;
  }
  good(a, p.z, p.y) && (p.x = a), good(p.x, b, p.y) && (p.z = b);
}
function clear(a, b) {
  let dx = b.x - a.x, dz = b.z - a.z, d = dx * dx + dz * dz;
  if (!d) return !0;
  for (let o of blocks) {
    let t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / d, 0, 1);
    if ((a.x + t * dx - o.x) ** 2 + (a.z + t * dz - o.z) ** 2 < (o.r + 0.14) ** 2) return !1;
  }
  return !0;
}
function target(g, p, yaw, arc = 0.53, range = 35) {
  let best = null, weight = 1 / 0;
  for (let q of g.players) {
    if (p.id === q.id || q.hp <= 0 || q.shield > 0) continue;
    let d = dist(p, q), a = Math.abs(turn(angle(p, q) - yaw)), score = a * 17 + d * 0.52;
    d < range && a < arc + 1.1 / Math.max(1, d) && score < weight && clear(p, q) && (best = q, weight = score);
  }
  return best;
}
function rank(g) {
  return [...g.players].sort((a, b) => b.k - a.k || a.d - b.d || b.damage - a.damage || a.id - b.id);
}
function emit(g, type, p, props = {}) {
  g.events.push({ seq: ++g.seq, type, time: g.t, id: p.id, x: p.x, z: p.z, ...props }), g.events.length > 45 && g.events.shift();
}
function spawn(g, p, start) {
  let a = p.id * TAU / 8, r = p.id % 2 === 0 ? 23 : 15;
  if (!start) {
    let max = -1;
    for (let i = 0; i < 16; i++) {
      let aa = i * TAU / 16 + 0.16, rr = i % 4 === 0 ? 46 : 25, x = Math.sin(aa) * rr, z = Math.cos(aa) * rr;
      if (!good(x, z, 0)) continue;
      let nearest = Math.min(35, ...g.players.filter((q) => q.hp > 0).map((q) => dist(q, { x, z }))) + Math.random() * 6;
      nearest > max && (max = nearest, r = rr, a = aa);
    }
  }
  Object.assign(p, { x: Math.sin(a) * r, z: Math.cos(a) * r, y: 0, vy: 0, vx: 0, vz: 0, yaw: -a, hp: 100, streak: 0, shield: start ? 1 : 2, cd: 0, shot: 0, warp: 0, dash: 0, dead: 0, moving: 0, flinch: 0, fire: 0, ai: null });
}
function create(players = [], difficulty = 1, map = 0) {
  setMap(map);
  let g = { map: mapId, players: [], shots: [], echoes: [], items: loot.map(() => 0), t: -3, seq: 0, events: [], over: !1, difficulty, uid: 0 };
  for (let i = 0; i < 8; i++) {
    let human = players[i], p = { id: i, name: human?.name || names[i], skin: human?.skin ?? i, gun: human?.gun ?? 0, bot: !human, k: 0, d: 0, damage: 0, charge: 40, combo: 0 };
    spawn(g, p, !0), g.players.push(p);
  }
  return g;
}
function hit(g, p, q, amount) {
  g.over || p.id === q.id || q.hp <= 0 || q.shield > 0 || q.dash > 0 || (amount = Math.min(q.hp, amount), p.damage += amount, q.hp -= amount, q.flinch = 0.13, p.charge = Math.min(100, p.charge + amount * 0.37), emit(g, "hit", p, { to: q.id, x: q.x, z: q.z, amount }), q.hp === 0 && (q.dead = 3, q.d++, p.k++, p.streak++, p.hp > 0 && (p.hp = Math.min(100, p.hp + 24)), p.combo = Math.max(p.combo, p.streak), emit(g, "kill", p, { to: q.id, x: q.x, z: q.z, streak: p.streak }), p.k >= LIMIT && (g.over = !0)));
}
function ai(g, p, dt) {
  let ai2 = p.ai;
  if (!ai2 || ai2.life <= 0) {
    let enemy = g.players.filter((q) => q !== p && q.hp > 0).sort((a, b) => dist(p, a) - dist(p, b))[0], d = enemy ? dist(p, enemy) : 100, goal = enemy || { x: 0, z: 0 }, zone = region(p.x, p.z);
    if (zone && d > 18 && (goal = { x: 0, z: 0 }), p.hp < 48) {
      let h = loot.find((l, i) => l.type && !g.items[i] && dist(l, p) < 10);
      h && (goal = h);
    }
    if (zone && region(goal.x, goal.z) !== zone) {
      let horizontal = Math.abs(p.x) > Math.abs(p.z), off = horizontal ? p.z : p.x, center = Math.abs(off) > 3.2 ? 46 : 27;
      goal = horizontal ? { x: Math.sign(p.x) * center, z: 0 } : { x: 0, z: Math.sign(p.z) * center };
    }
    if (!zone && region(goal.x, goal.z) > 0 && d > 15) {
      let [x, z] = islands[region(goal.x, goal.z)];
      goal = { x: x * islands[0][2] / 56, z: z * islands[0][2] / 56 };
    }
    let facing = angle(p, goal), visible = goal === enemy && d < 23 && clear(p, goal), strafe = Math.sin(g.t * 0.9 + p.id * 2) > 0 ? 1 : -1, move = facing + (visible ? (d < 6 ? 2.3 : d < 13 ? 1.2 : 0.28) * strafe : 0);
    for (let j = 0; j < 8 && !good(p.x + Math.sin(move) * 1.9, p.z - Math.cos(move) * 1.9, 0); j++) move += 0.54 * (p.id % 2 ? 1 : -1);
    ai2 = p.ai = { life: 0.19 + Math.random() * 0.13, yaw: facing + (Math.random() - 0.5) * 0.35, x: Math.sin(move), z: -Math.cos(move), shoot: visible && Math.random() < [0.41, 0.7, 0.92][g.difficulty], dash: visible && d < 7 && Math.random() < 0.15, nova: d < 8 && visible, jump: visible && Math.random() < 0.025 };
  }
  return ai2.life -= dt, ai2;
}
function step(g, inputs, dt) {
  if (mapId !== g.map && setMap(g.map), !g.over && (g.t += dt, !(g.t < 0))) {
    if (g.t >= DURATION) {
      g.over = !0;
      return;
    }
    for (let i = 0; i < g.items.length; i++) g.items[i] = Math.max(0, g.items[i] - dt);
    for (let p of g.players) {
      if (p.hp <= 0) {
        p.dead -= dt, p.dead <= 0 && (spawn(g, p, !1), emit(g, "spawn", p, { yaw: p.yaw }));
        continue;
      }
      let input = p.bot ? ai(g, p, dt) : inputs[p.id] || {}, yaw = p.yaw = input.yaw ?? p.yaw;
      for (let key of ["shield", "cd", "warp", "shot", "dash", "flinch", "fire"]) p[key] = Math.max(0, p[key] - dt);
      let dx = input.x || 0, dz = input.z || 0, len = Math.hypot(dx, dz);
      len > 1 && (dx /= len, dz /= len), input.jump && p.y === 0 && (p.vy = 9.1, emit(g, "jump", p)), p.vy -= 24 * dt, p.y = Math.max(0, p.y + p.vy * dt), p.y || (p.vy = 0), input.dash && !p.cd && (p.cd = DASH, p.dash = 0.19, p.ax = len > 0.1 ? dx / Math.min(1, len) : Math.sin(yaw), p.az = len > 0.1 ? dz / Math.min(1, len) : -Math.cos(yaw), g.echoes.push({ x: p.x, z: p.z, id: p.id, left: 0.78, uid: g.uid++ }), emit(g, "dash", p));
      let speed = (p.bot ? [4.1, 5, 6.6][g.difficulty] : SPEED) * pace(p);
      p.vx = p.dash ? 34 * p.ax : dx * speed, p.vz = p.dash ? 34 * p.az : dz * speed, p.moving = Math.hypot(p.vx, p.vz);
      let sub = p.dash ? 4 : 1;
      for (let i = 0; i < sub; i++) slide(p, p.vx * dt / sub, p.vz * dt / sub);
      !p.warp && portals.some((a) => dist(p, a) < 1.75) && (p.x *= -0.93, p.z *= -0.93, p.warp = 2, p.dash = 0, emit(g, "warp", p));
      for (let i = 0; i < loot.length; i++) {
        let l = loot[i];
        !g.items[i] && dist(p, l) < 1.55 && (l.type ? p.hp : p.charge) < 100 && (l.type ? p.hp = Math.min(100, p.hp + 40) : p.charge = Math.min(100, p.charge + 24), g.items[i] = l.type ? 14 : 9, emit(g, "loot", p, { heal: l.type }));
      }
      if (input.nova && p.charge >= 100) {
        p.charge = 0, p.shield = 0, emit(g, "nova", p);
        for (let q of g.players) dist(p, q) < 11 && hit(g, p, q, 65);
      }
      if (input.shoot && !p.shot && !p.dash) {
        let gun = blasters[p.bot ? 0 : p.gun] || blasters[0];
        p.shield = 0, p.shot = p.bot ? [0.93, 0.72, 0.54][g.difficulty] : gun.rate, p.fire = 0.15;
        let q = target(g, p, yaw, p.bot ? 0.35 : 0.56, gun.life * 37), a = yaw;
        if (q) {
          let lead = dist(p, q) / 37;
          a = angle(p, { x: q.x + q.vx * lead, z: q.z + q.vz * lead });
        }
        p.bot && (a += (Math.random() - 0.5) * [0.53, 0.33, 0.2][g.difficulty]);
        for (let n = 0; n < gun.count; n++) {
          let spread = (n - (gun.count - 1) / 2) * 0.17;
          g.shots.push({ x: p.x, z: p.z, y: p.y, vx: Math.sin(a + spread) * 37, vz: -Math.cos(a + spread) * 37, id: p.id, uid: g.uid++, age: 0, lock: spread ? -1 : q?.id ?? -1, life: gun.life, dmg: p.bot ? 15 : gun.damage });
        }
        emit(g, "shot", p);
      }
    }
    g.echoes = g.echoes.filter((e) => {
      if (e.left -= dt, e.left > 0) return !0;
      emit(g, "blast", e);
      for (let q of g.players) dist(e, q) < 5.4 && hit(g, g.players[e.id], q, 42);
      return !1;
    }), g.shots = g.shots.filter((s) => {
      s.age += dt;
      let q = g.players[s.lock];
      if (q && q.hp > 0 && s.age < 0.65) {
        let a = angle(s, q), current = Math.atan2(s.vx, -s.vz);
        a = current + clamp(turn(a - current), -dt * 1.06, dt * 1.06), s.vx = 37 * Math.sin(a), s.vz = -37 * Math.cos(a);
      }
      for (let j = 0; j < 2; j++) {
        if (s.x += s.vx * dt / 2, s.z += s.vz * dt / 2, s.y *= 1 - dt * 2, blocked(s.x, s.z, 0.16, s.y + 1.1)) return !1;
        for (let victim of g.players) if (s.id !== victim.id && victim.hp > 0 && dist(s, victim) < 1.03 && Math.abs(s.y - victim.y) < 1.55)
          return hit(g, g.players[s.id], victim, s.dmg ?? 21), !1;
      }
      return s.age < (s.life ?? 1);
    });
  }
}
function advance(g, inputs, elapsed) {
  for (; elapsed > 1e-7 && !g.over; ) {
    let dt = Math.min(elapsed, 0.016666666666666666);
    step(g, inputs, dt), elapsed -= dt;
  }
}
var TAU, LIMIT, DURATION, DASH, SPEED, clamp, dist, turn, angle, islands, original, portals, skins, names, blocks, loot, mapId, blocked, init_sim = __esm({
  "public/game/sim.mjs"() {
    "use strict";
    init_shop();
    TAU = Math.PI * 2, LIMIT = 12, DURATION = 180, DASH = 4, SPEED = 8.6, clamp = (n, min, max) => Math.min(max, Math.max(min, n)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), angle = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), islands = [
      [0, 0, 32, "Sun Temple", 9096770],
      [0, -54, 15, "Bloom Grove", 11198057],
      [54, 0, 15, "Ember Peak", 16303696],
      [0, 54, 15, "Moon Garden", 9296053],
      [-54, 0, 15, "Jade Falls", 5426561]
    ], original = islands.map((x) => x.slice()), portals = islands.slice(1).map(([x, z]) => ({ x: x * 62 / 54, z: z * 62 / 54 })), skins = [16742689, 10519039, 4704959, 16665989, 5742847, 16762162, 8689332, 14635299], names = ["Blitz", "Nyx", "Mochi", "Pepper", "Drift", "Sunny", "Ghost", "Rocket"];
    blocks = [], loot = [], mapId = -1;
    setMap(0);
    blocked = (x, z, r = 0.5, h = 0) => blocks.some((o) => h < o.h && (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2);
  }
});

// public/game/software.mjs
import { Matrix4, Frustum } from "./three.module.min.js";
function faces(geometry, material) {
  let pos = geometry.attributes.position.array, norm = geometry.attributes.normal?.array, col = geometry.attributes.color?.array, ix = geometry.index?.array, n = ix ? ix.length : pos.length / 3, tri = new Float32Array(n / 3 * 12);
  for (let i = 0, j = 0; i < n; i += 3) {
    let k = 0, r = 0, g = 0, b = 0;
    for (let v = 0; v < 3; v++)
      k = (ix ? ix[i + v] : i + v) * 3, tri[j++] = pos[k], tri[j++] = pos[k + 1], tri[j++] = pos[k + 2], col && (r += col[k] / 3, g += col[k + 1] / 3, b += col[k + 2] / 3);
    let l = material.isMeshLambertMaterial && norm ? light(norm[k], norm[k + 1], norm[k + 2]) : 1;
    tri[j++] = color((col ? r : material.color.r) * l), tri[j++] = color((col ? g : material.color.g) * l), tri[j++] = color((col ? b : material.color.b) * l);
  }
  return tri;
}
function software(canvas) {
  let ctx = canvas.getContext("2d", { alpha: !1 }), cache = /* @__PURE__ */ new WeakMap(), vp = new Matrix4(), mvp = new Matrix4(), clip = new Frustum(), w = 0, h = 0, img, pixels, depth, ratio = 1;
  function setSize(width, height) {
    let factor = Math.min(1, Math.sqrt(254e3 / (width * height)) * Math.min(1.35, ratio));
    w = canvas.width = Math.floor(width * factor), h = canvas.height = Math.floor(height * factor), img = ctx.createImageData(w, h), pixels = new Uint32Array(img.data.buffer), depth = new Float32Array(pixels.length);
  }
  function draw(node) {
    if (!node.isMesh || !clip.intersectsObject(node)) return;
    let { geometry: g, material: m } = node;
    if (g.type === "SphereGeometry" || m.wireframe) return;
    let batch = cache.get(g);
    batch || (batch = /* @__PURE__ */ new Map(), cache.set(g, batch)), batch.has(m) || batch.set(m, faces(g, m));
    let a = batch.get(m), e = mvp.multiplyMatrices(vp, node.matrixWorld).elements, hw = w * 0.5, hh = h * 0.5;
    for (let k = 0; k < a.length; k += 12) {
      let x = a[k], y = a[k + 1], z = a[k + 2], aw = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (aw < 0.15) continue;
      let ax = hw + hw * (e[0] * x + e[4] * y + e[8] * z + e[12]) / aw, ay = hh - hh * (e[1] * x + e[5] * y + e[9] * z + e[13]) / aw;
      x = a[k + 3], y = a[k + 4], z = a[k + 5];
      let bw = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (bw < 0.15) continue;
      let bx = hw + hw * (e[0] * x + e[4] * y + e[8] * z + e[12]) / bw, by = hh - hh * (e[1] * x + e[5] * y + e[9] * z + e[13]) / bw;
      x = a[k + 6], y = a[k + 7], z = a[k + 8];
      let cw = e[3] * x + e[7] * y + e[11] * z + e[15];
      if (cw < 0.15) continue;
      let cx = hw + hw * (e[0] * x + e[4] * y + e[8] * z + e[12]) / cw, cy = hh - hh * (e[1] * x + e[5] * y + e[9] * z + e[13]) / cw, l = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), r = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
      if (l > r) continue;
      let t = Math.max(0, Math.ceil(Math.min(ay, by, cy))), b = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      if (t > b) continue;
      let div = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(div) < 0.035) continue;
      let u = (by - cy) / div, v = (cx - bx) / div, s = (cy - ay) / div, q = (ax - cx) / div, iz = 1 / cw, dz1 = 1 / aw - iz, dz2 = 1 / bw - iz, fog = Math.min(0.93, ((aw + bw + cw) / 385) ** 2), c = pack(a[k + 9] * (1 - fog) + fog * 191, a[k + 10] * (1 - fog) + fog * 239, a[k + 11] * (1 - fog) + fog * 255);
      for (let j = t; j <= b; j++) {
        let p1 = u * (l - cx) + v * (j - cy), p2 = s * (l - cx) + q * (j - cy), index = j * w + l;
        for (let i = l; i <= r; i++, index++, p1 += u, p2 += s) {
          if (p1 < -1e-4 || p2 < -1e-4 || p1 + p2 > 1.0001) continue;
          let d = iz + p1 * dz1 + p2 * dz2;
          d > depth[index] && (depth[index] = d, pixels[index] = m.transparent ? 4278190080 | (pixels[index] >>> 1 & 8355711) + (pixels[index] >>> 2 & 4144959) : c);
        }
      }
    }
  }
  function render(scene, camera) {
    for (let y = 0; y < h; y++) {
      let t = Math.min(1, y / h * 3.5);
      pixels.fill(mapId === 2 ? pack(142 + 111 * t, 63 + 107 * t, 160 - 53 * t) : pack(59 + 124 * t, 176 + 66 * t, 253), y * w, (y + 1) * w);
    }
    depth.fill(0), scene.updateMatrixWorld(), vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), clip.setFromProjectionMatrix(vp), scene.traverseVisible(draw), ctx.putImageData(img, 0, 0);
  }
  return { setSize, setPixelRatio(v) {
    ratio = v;
  }, render };
}
var pack, color, light, init_software = __esm({
  "public/game/software.mjs"() {
    "use strict";
    init_sim();
    pack = (r, g, b) => 4278190080 | r | g << 8 | b << 16, color = (v) => Math.min(255, Math.round(255 * Math.sqrt(Math.max(0, v)))), light = (nx, ny, nz) => 0.52 + 0.1 * ny + 0.67 * Math.max(0, -0.466 * nx + 0.824 * ny - 0.32 * nz);
  }
});

// public/game/world.mjs
var world_exports = {};
__export(world_exports, {
  createWorld: () => createWorld
});
import * as T from "./three.module.min.js";
function rand() {
  return seed = Math.imul(1664525, seed) + 1013904223 >>> 0, seed / 4294967296;
}
function mat(color2) {
  return mats.has(color2) || mats.set(color2, new T.MeshBasicMaterial({ color: color2 })), mats.get(color2);
}
function piece(parent, kind, c, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
  let o = new T.Mesh(geo[kind] || kind, mat(c));
  return parent.add(o), o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.set(rx, ry, rz, "YXZ"), o;
}
function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  return parent.add(o), o.position.set(x, y, z), o;
}
function bake(root, material = whiteLight) {
  let positions = [], colors = [], v = new T.Vector3();
  root.updateMatrixWorld(!0);
  let inv = new T.Matrix4().copy(root.matrixWorld).invert(), m = new T.Matrix4();
  root.traverse((o) => {
    if (!o.isMesh) return;
    m.multiplyMatrices(inv, o.matrixWorld);
    let a = o.geometry.attributes.position, ix = o.geometry.index, c = o.material.color;
    for (let i = 0; i < (ix ? ix.count : a.count); i++)
      v.fromBufferAttribute(a, ix ? ix.getX(i) : i).applyMatrix4(m), positions.push(v.x, v.y, v.z), colors.push(c.r, c.g, c.b);
  });
  let mesh = surface(positions, colors, material);
  return root.clear(), root.add(mesh), mesh;
}
function surface(pos, col, material = whiteLight) {
  let g = new T.BufferGeometry();
  return g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), g.setAttribute("color", new T.Float32BufferAttribute(col, 3)), g.computeVertexNormals(), new T.Mesh(g, material);
}
function land(root, [cx, cz, r, title, color2], idx) {
  let points = [], colors = [], rings = [], n = idx ? 56 : 90, steps = Math.ceil(r / 1.3), base = new T.Color(color2), sand = new T.Color(mapId === 1 ? 6867439 : mapId === 2 ? 16749651 : idx === 3 ? 11907054 : 16174719);
  function tri(a, b, c, tint) {
    let s = 0.92 + rand() * 0.13;
    for (let v of [a, b, c]) {
      points.push(...v.xyz);
      let k = tint || v.c;
      colors.push(s * k.r, s * k.g, s * k.b);
    }
  }
  for (let j = 0; j <= steps; j++) {
    let row = [];
    for (let i = 0; i < n; i++) {
      let a = i / n * TAU, rad = j === 0 ? 0 : j / steps * (r + 0.5) + (rand() - 0.5) * 0.52, x = cx + Math.sin(a) * rad, z = cz + Math.cos(a) * rad, path = Math.min(Math.abs(x), Math.abs(z)), k = clamp((3 + Math.sin(rad * 0.34) * 0.45 - path) * 1.1, 0, 1), c = base.clone().multiplyScalar(0.77 + 0.26 * rand() + 0.15 * Math.sin(0.48 * x + 0.15 * z));
      c.lerp(sand, Math.max(k, idx ? 0 : clamp(5.5 - rad, 0, 1))), row.push({ xyz: [x, terrain(x, z), z], c });
    }
    if (rings.push(row), j) for (let i = 0; i < n; i++) {
      let a = rings[j - 1], b = row, l = (i + 1) % n;
      tri(a[i], b[i], b[l]), j > 1 && tri(a[i], b[l], a[l]);
    }
  }
  let edge = rings.at(-1);
  for (let [depth, scale, col] of [[0.9, 0.99, mapId === 1 ? 8772095 : mapId === 2 ? 16144410 : 7512886], [2, 0.98, 11499847], [6, 0.9, 8676442], [14, 0.62, 6050914], [23, 0.22, 4212576], [28, 0, 3752809]]) {
    let row = edge.map(({ xyz: [x, y, z] }) => ({ xyz: [cx + (x - cx) * scale, -depth - rand() * depth * 0.3, cz + (z - cz) * scale] }));
    for (let i = 0; i < n; i++) {
      let l = (i + 1) % n, c = new T.Color(col).multiplyScalar(0.72 + rand() * 0.48);
      tri(edge[i], row[i], row[l], c), tri(edge[i], row[l], edge[l], c);
    }
    edge = row;
  }
  root.add(surface(points, colors));
  let plants = group(root), palette = mapId === 1 ? [5278368, 11464703, 9484767] : mapId === 2 ? [15548961, 16760862, 9978232] : [[4891442, 11923259, 2393946], [16742312, 15940998, 16165574], [16745762, 16767293, 13452588], [10252522, 6781674, 7666381], [1148007, 3137913, 4697931]][idx];
  for (let i = 0; i < (idx ? 120 : 450); i++) {
    let a = rand() * TAU, d = Math.sqrt(rand()) * r, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (Math.abs(x) < 3 || Math.abs(z) < 3) continue;
    let y = terrain(x, z) - 0.09;
    if (i % 6 === 0) piece(plants, "ball", 12037504, x, y, z, 0.24, 0.21, 0.28);
    else {
      let size = 0.19 + rand() * 0.32;
      for (let j = -1; j <= 1; j++) piece(plants, "pyr", palette[j + 1], x + j * 0.13, y + size * 0.39, z, 0.11, size * 1.55, 0.12, -j * 0.6);
      i % 4 === 1 && piece(plants, "spike", i % 8 === 1 ? 16732786 : 16772436, x, y + size * 1.1, z, 0.13);
    }
  }
  for (let j = 0; j < 50; j++) {
    let a = rand() * TAU, x = cx + Math.sin(a) * (r - 0.7), z = cz + Math.cos(a) * (r - 0.7);
    Math.min(Math.abs(x), Math.abs(z)) < 5 || (piece(plants, "ball", palette[j % 3], x, terrain(x, z), z, 1.3, 0.45 + rand() * 0.53, 1.3), j % 3 === 0 && piece(plants, "cone", palette[2], x, -1.7, z, 1.22, 4 + rand() * 4, 1, Math.PI));
  }
  bake(plants);
}
function palm(o, h, idx) {
  if (mapId === 1) {
    piece(o, "pipe", 6898760, 0, 0.9, 0, 0.48, 2, 0.48);
    for (let j = 0; j < 3; j++) {
      let w = 2.1 - 0.45 * j, y = h * (0.4 + j * 0.228);
      piece(o, "cone", 2518403, 0, y, 0, w, h * 0.56, w), piece(o, "cone", 15793407, 0, y + 0.25, 0, w * 0.92, h * 0.545, w * 0.92);
    }
    return;
  }
  if (mapId === 2) {
    for (let i = -1; i <= 1; i++) {
      let tall = i ? h * 0.55 : h;
      piece(o, "cone", 3746379, i * 0.54, tall * 0.42, 0, 0.76, tall, 0.8, -i * 0.32), piece(o, "spike", i ? 16729609 : 16759062, i * 0.96, tall * 0.9, 0, 0.48, 1.26, 0.48, -i * 0.32);
    }
    return;
  }
  let leaves = [[425296, 4637237, 11659830], [15156113, 16746941, 16761306], [15755303, 16758824, 16768088], [4802496, 10579180, 3465423], [28513, 49014, 7728690]][idx];
  for (let j = 0; j < 8; j++) piece(o, "pipe", j % 2 ? 9655852 : 12155188, 0.29 * Math.sin(j * 0.62), h * (j + 0.3) / 8, 0, 0.59 - j * 0.035, h / 7, 0.52 - j * 0.034, Math.sin(j * 0.6 - 1) * 0.2);
  for (let i = 0; i < 10; i++) {
    let a = i * 2.4, k = i % 3, y = h + (k - 1) * 0.58;
    piece(o, "spike", leaves[k], Math.sin(a) * 1.43, y, Math.cos(a) * 1.43, 0.94, 0.38, 2.5, 0, 0.39 - 0.34 * k, a), k || piece(o, "pyr", leaves[0], Math.sin(a) * 3.13, y - 0.89, Math.cos(a) * 3.13, 0.65, 1.9, 0.47, Math.PI, 0.4, a);
  }
  for (let i = 0; i < 3; i++) piece(o, "ball", 14189094, Math.cos(i * 2) * 0.48, h - 0.8, Math.sin(i * 2) * 0.48, 0.42);
}
function pillar(o, r, h) {
  piece(o, "box", 13668420, 0, h * 0.45, 0, r * 1.46, h * 0.95, r * 1.46);
  for (let j = 0; j < 3; j++) piece(o, "box", j % 2 ? 15844474 : 16766347, 0, h * (0.19 + 0.29 * j), 0, r * 1.57, h * 0.277, r * 1.57, 0, 0, 0.03 * j);
  for (let [pos, c, w] of [[0, 9659203, 1.88], [0.12, gold, 1.77], [0.91, 11232556, 1.84], [1, 16172150, 1.98], [1.08, 7775793, 1.85]]) piece(o, "box", c, 0, h * pos, 0, r * w, 0.34, r * w);
  for (let i of [-1, 1])
    piece(o, "box", 11102505, 0, 0.65 * h, i * r * 0.804, 0.72, 0.72, 0.09, Math.PI / 4), piece(o, "box", aqua, 0, 0.65 * h, i * r * 0.86, 0.41, 0.41, 0.11, Math.PI / 4);
}
function fox(scene, skin, gun = 0) {
  let o = group(scene), body = group(o), fur = skins[skin], belt = 6894888, black = 1643310, b = (k, c, ...a) => piece(body, k, c, ...a);
  b("ball", navy, 0, 0.91, 0, 0.48, 0.61, 0.38), b("pipe", belt, 0, 0.76, 0, 0.51, 0.16, 0.39);
  let trim = [red, 14370559, 2490268, 16765021, 11005439, gold, 6574335, 16745017][skin];
  b("pipe", trim, 0, 1.28, 0, 0.61, 0.24, 0.52), b("round", fur, 0, 1.85, 0, 0.8, 0.68, 0.65);
  for (let s of [-1, 1])
    b("pyr", black, s * 0.52, 2.39, 0.03, 0.38, 0.92, 0.34, -s * 0.32, 0, Math.PI / 4), b("pyr", fur, s * 0.51, 2.31, -0.04, 0.35, 0.78, 0.32, -s * 0.32), b("pyr", 16755572, s * 0.55, 2.35, -0.18, 0.22, 0.55, 0.13, -s * 0.32), b("ball", white, s * 0.32, 1.61, -0.33, 0.45, 0.23, 0.33), b("pyr", white, s * 0.7, 1.66, -0.27, 0.22, 0.53, 0.24, -s * 1.17), b("ball", black, s * 0.31, 1.92, -0.551, 0.123, 0.188, 0.088, s * 0.18), b("ball", aqua, s * 0.31, 1.92, -0.61, 0.069, 0.11, 0.058), b("ball", white, s * 0.31, 1.985, -0.652, 0.036), b("pipe", belt, 0, 2.12, 0, 0.8, 0.15, 0.621), b("ball", gold, s * 0.266, 2.28, -0.43, 0.32, 0.249, 0.193, s * 0.17), b("ball", 51952, s * 0.266, 2.305, -0.5, 0.254, 0.203, 0.16, s * 0.17), b("ball", white, s * 0.23, 2.381, -0.622, 0.086, 0.035, 0.026, s * 0.17);
  b("ball", white, 0, 1.69, -0.57, 0.27, 0.165, 0.24), b("ball", black, 0, 1.77, -0.753, 0.126, 0.089, 0.095), b("box", gold, 0, 2.12, 0.634, 0.25, 0.16, 0.068), b("box", navy, 0, 2.12, 0.68, 0.13, 0.079, 0.023), b("box", belt, 0, 1.02, 0.381, 0.18, 0.64, 0.08, -0.69), b("box", gold, 0, 1, 0.436, 0.28, 0.28, 0.1, 0.785), b("box", aqua, 0, 1, 0.491, 0.17, 0.17, 0.06, 0.785), bake(body);
  let limbs = [];
  for (let s of [-1, 1]) {
    let leg = group(o, s * 0.223, 0.72, 0), arm = group(o, s * 0.51, 1.17, 0);
    if (piece(leg, "pipe", navy, 0, -0.21, 0, 0.197, 0.46, 0.19), piece(leg, "ball", black, 0, -0.48, -0.079, 0.26, 0.26, 0.338), piece(leg, "pipe", gold, 0, -0.367, 0, 0.24, 0.075, 0.23), piece(arm, "ball", fur, 0, -0.2, 0, 0.221, 0.345, 0.22), piece(arm, "ball", navy, 0, -0.5, -0.04, 0.36, 0.354, 0.33), piece(arm, "pipe", gold, 0, -0.41, -0.04, 0.37, 0.22, 0.365), piece(arm, "spike", aqua, s * 0.33, -0.415, -0.02, 0.14, 0.174, 0.19), piece(arm, "ball", black, 0, -0.75, -0.08, 0.26, 0.246, 0.25), s === 1) {
      let col = blasters[gun].tone, long = [0.48, 0.48, 0.63, 0.76][gun], rad = [0.18, 0.19, 0.16, 0.26][gun];
      if (piece(arm, "pipe", 2699339, 0.09, -0.91, -0.05, rad, long, rad), piece(arm, "pipe", col, 0.09, -0.86 - long * 0.45, -0.05, rad * 1.1, 0.16, rad * 1.1), piece(arm, "spike", col, 0.09, -0.92 - long * 0.52, -0.05, rad * 0.96, 0.23, rad * 0.96), gun === 1) for (let k of [-1, 1]) piece(arm, "spike", col, 0.09 + k * 0.26, -0.96, -0.05, 0.1, 0.38, 0.1, -0.17 * k);
      gun === 2 && piece(arm, "box", col, 0.26, -0.81, 0, 0.06, 0.46, 0.16), gun === 3 && piece(arm, "pipe", gold, 0.09, -1.04, -0.05, 0.32, 0.13, 0.32);
    }
    bake(leg), bake(arm), limbs.push({ s, leg, arm });
  }
  let tail = group(o, 0, 0.74, 0.21);
  piece(tail, "ball", fur, 0, 0.23, 0.61, 0.39, 0.392, 0.76, 0, -0.37), piece(tail, "cone", white, 0, 0.54, 1.19, 0.348, 0.84, 0.336, 0, 1), bake(tail);
  let scarf = group(o, 0.3, 1.33, 0.38);
  return piece(scarf, "box", trim, 0.21, 0, 0.49, 0.31, 0.114, 1.15, 0, 0.14, 0.38), piece(scarf, "box", trim, 0.48, -0.05, 1.18, 0.28, 0.108, 0.48, 0, -0.28, 0.35), bake(scarf), { o, body, limbs, tail, scarf };
}
function backdrop(scene) {
  let sphere = new T.SphereGeometry(310, 32, 20), tones = [];
  for (let i = 0; i < sphere.attributes.position.count; i++) {
    let v = sphere.attributes.position.getY(i) / 310, c = new T.Color(mapId === 2 ? 16758389 : mapId === 1 ? 15201535 : 13105919).lerp(new T.Color(mapId === 2 ? v > 0 ? 7486907 : 15548970 : mapId === 1 ? 6846171 : v > 0 ? 1412858 : 3719647), Math.min(1, Math.abs(v) * 1.9));
    tones.push(c.r, c.g, c.b);
  }
  sphere.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  let sky = new T.Mesh(sphere, new T.MeshBasicMaterial({ vertexColors: !0, side: T.BackSide, fog: !1 }));
  scene.add(sky);
  let far = group(scene), clouds = group(scene);
  for (let i = 0; i < 30; i++) {
    let a = i * 2.4, r = 100 + rand() * 59, x = Math.cos(a) * r, z = Math.sin(a) * r, y = -18 + rand() * 54, size = 4 + rand() * 11;
    piece(far, "cone", 7497100, x, y - 15, z, size, 32, size, Math.PI), piece(far, "pipe", mapId === 2 ? 14374684 : mapId === 1 ? 14413823 : 6598986, x, y + 1, z, size, 2, size);
    for (let j = -1; j <= 1; j++) piece(far, "box", 16761980, x + j * size * 0.5, y + 3, z, 3, rand() * 18, 4);
    i % 2 === 0 && piece(far, "box", mapId === 2 ? 16737810 : 5432063, x * 0.92, y - 36, z * 0.92, 3, 76, 3);
    for (let j = 0; j < 5; j++) piece(clouds, "ball", mapId === 2 ? 16291217 : 15925247, x + j * 7, i % 3 === 0 ? -19 + rand() * 3 : 18 + rand() * 18, z, 10 + rand() * 9, 6 + rand() * 6, 14);
  }
  return bake(far), bake(clouds, new T.MeshBasicMaterial({ vertexColors: !0 })), sky;
}
function islandDetails(scene) {
  let props = [], arches = [];
  for (let p of blocks) {
    let o = group(scene, p.x, terrain(p.x, p.z) - 0.2, p.z), idx = Math.abs(p.x) < 32 && Math.abs(p.z) < 32 ? 0 : p.z < -32 ? 1 : p.x > 32 ? 2 : p.z > 32 ? 3 : 4;
    if (p.k === "palm") palm(o, p.h, idx);
    else if (p.k === "rock") {
      piece(o, "ball", 8684182, 0, 0.61, 0, p.r * 1.14, p.h * 0.75, p.r), piece(o, "ball", mapId === 1 ? 15662847 : mapId === 2 ? 14370843 : 10340657, 0.36, p.h * 0.82, 0.1, p.r * 0.8, 0.51, p.r * 0.8);
      for (let k = 0; k < 3; k++) piece(o, "spike", mapId === 2 ? k === 1 ? 16766515 : 16734222 : k === 1 ? aqua : 573367, k * 0.5 - 0.5, p.h + 0.6, 0, 0.41, 1.42 - k * 0.26, 0.46, -k * 0.46 + 0.3);
    } else pillar(o, p.r, p.h);
    bake(o), props.push({ o, p });
  }
  let deco = group(scene);
  for (let i = 0; i < 4; i++) {
    let a = i * Math.PI / 2, rot = group(deco);
    rot.rotation.y = a;
    for (let j = islands[0][2] - 2; j <= 41; j++) {
      let x = Math.sin(a) * j, z = Math.cos(a) * j;
      piece(rot, "box", mapId === 1 ? 9559039 : mapId === 2 ? 4798808 : j % 2 ? 14986074 : 14194003, 0, terrain(x, z) - 0.18, j, 8.56, 0.38, 1.02, 0, -Math.atan((terrain(x + Math.sin(a), z + Math.cos(a)) - terrain(x - Math.sin(a), z - Math.cos(a))) / 2));
      for (let s of [-1, 1]) piece(rot, "box", gold, s * 3.86, terrain(x, z) + 0.022, j, 0.17, 0.08, 1.05);
      if (j % 3 === 0) for (let s of [-1, 1])
        piece(rot, "box", 8669233, s * 4.19, terrain(x, z) - 0.4, j, 0.47, 3, 0.47), piece(rot, "box", gold, s * 4.19, terrain(x, z) + 1.13, j, 0.53, 0.22, 0.53);
    }
    if (mapId === 2)
      for (let j = 10; j <= 44; j++) {
        let x = j, z = 54 - j, y = terrain(x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a));
        piece(rot, "box", j % 2 ? 6436948 : 4796747, x, y - 0.22, z, 6.8, 0.46, 1.46, 0, 0, -Math.PI / 4);
        for (let d of [-1, 1]) piece(rot, "box", 16742935, x + d * 2.27, y + 0.04, z + d * 2.27, 0.27, 0.14, 1.5, 0, 0, -Math.PI / 4);
      }
    if (!mapId) {
      let bar = group(scene);
      bar.rotation.y = a, piece(bar, "box", 16367207, 0, 5.47, 5, 12, 0.99, 1.94), piece(bar, "box", 8999734, 0, 6.03, 5, 12.4, 0.26, 2.1), piece(bar, "box", 10214195, 0, 6.26, 5, 12.32, 0.24, 2.08);
      for (let j = -3; j <= 3; j++) piece(bar, "box", j === 0 ? aqua : 11694384, j * 1.55, 5.55, 6, 0.42, 0.42, 0.12, 0.785);
      bake(bar), arches.push(bar);
    }
    let c = portals[i], ring = group(deco, c.x, terrain(c.x, c.z) + 2.3, c.z);
    ring.rotation.y = -a, piece(ring, "donut", gold, 0, 0, 0, 2.66, 2.66, 1.7), piece(ring, "ring", aqua, 0, 0, 0, 2.19);
    for (let j = 0; j < 10; j++) piece(ring, "spike", 58875, Math.cos(j * 0.628) * 2.7, Math.sin(j * 0.628) * 2.7, 0, 0.32, 0.39, 0.56);
  }
  let idol = group(scene);
  if (!mapId)
    piece(idol, "pipe", 16371331, 0, 6.66, 0, 3.2, 0.55, 3.2), piece(idol, "pipe", 13995569, 0, 7.15, 0, 2.8, 0.55, 2.8), piece(idol, "ring", gold, 0, 9.8, 0, 4.1), piece(idol, "ring", 1500136, 0, 9.8, 0, 3.44), piece(idol, "spike", 588011, 0, 10, 0, 1.45, 2.52, 1.45), bake(idol);
  else
    for (let i = 0; i < 4; i++) {
      let ring = group(deco);
      ring.rotation.y = i * Math.PI / 2;
      for (let j = -1; j <= 1; j++) piece(ring, "spike", mapId === 1 ? 7659519 : 16733463, 7 + j * 1.4, 4 - Math.abs(j) * 1.5, 54, 1.1, 5 - Math.abs(j), 1, -j * 0.3);
    }
  return bake(deco), { props, arches, idol };
}
function createWorld(canvas, overlay, quality) {
  seed = 6408;
  let gl = canvas.getContext("webgl2", { antialias: !0, alpha: !1, powerPreference: "high-performance" }), renderer = gl ? new T.WebGLRenderer({ canvas, context: gl, antialias: !0, alpha: !1 }) : software(canvas), scene = new T.Scene(), camera = new T.PerspectiveCamera(56, 1, 0.13, 400);
  scene.background = new T.Color(9890047), scene.fog = new T.FogExp2(mapId === 1 ? 13033210 : mapId === 2 ? 16757642 : 12381951, 0.0115), scene.add(new T.HemisphereLight(16775935, 14337279, 1.83));
  let sun = new T.DirectionalLight(16773835, 2.08);
  sun.position.set(-26, 46, -18), scene.add(sun);
  let sky = backdrop(scene), fx = [], pool = [], characters = [], shadowMaterial = new T.MeshBasicMaterial({ color: 1581622, transparent: !0, opacity: 0.27, depthWrite: !1 });
  function shadow(x, z, r) {
    let s = new T.Mesh(geo.pipe, shadowMaterial);
    return scene.add(s), s.scale.set(r, 0.012, r * 0.82), s.position.set(x, terrain(x, z) + 0.076, z), s.rotation.x = -Math.atan(terrain(x, z + 0.5) - terrain(x, z - 0.5)), s.rotation.z = Math.atan(terrain(x + 0.5, z) - terrain(x - 0.5, z)), s;
  }
  islands.forEach((p, i) => land(scene, p, i));
  let { props, arches, idol } = islandDetails(scene);
  for (let p of blocks) shadow(p.x + 0.24, p.z + 0.36, p.r * 1.48);
  let drops = loot.map((l) => {
    let o = group(scene, l.x, 0, l.z);
    if (l.type) {
      piece(o, "box", white, 0, 0, 0, 0.95, 0.95, 0.35);
      for (let s of [-1, 1])
        piece(o, "box", 16720211, 0, 0, s * 0.2, 0.62, 0.23, 0.09), piece(o, "box", 16720211, 0, 0, s * 0.2, 0.23, 0.62, 0.09);
    } else
      piece(o, "spike", 60159, 0, 0, 0, 0.47, 0.82, 0.47), piece(o, "ring", white, 0, 0, 0, 0.55, 0.55, 0.28, 0, 1.24);
    return bake(o), { o, s: shadow(l.x, l.z, 0.54) };
  }), gates = portals.map((p) => {
    let o = group(scene, p.x, terrain(p.x, p.z) + 2.3, p.z);
    o.rotation.y = p.x ? Math.PI / 2 : 0;
    for (let j = 0; j < 3; j++) piece(o, "ring", j % 2 ? aqua : 12124159, 0, 0, 0, 1.9);
    return o;
  }), ctx = overlay.getContext("2d"), w, h, ratio, scale, high = !1, shake = 0, clock = 0;
  function resize(detail = quality) {
    quality = detail, w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, 2), renderer.setPixelRatio(Math.min(detail === 0 ? 0.8 : detail === 1 ? 1.3 : 2, devicePixelRatio)), renderer.setSize(w, h, !1), overlay.width = w * ratio, overlay.height = h * ratio, ctx.setTransform(ratio, 0, 0, ratio, 0, 0), camera.aspect = w / h, camera.fov = h > w ? 70 : 56, camera.updateProjectionMatrix(), scale = clamp(h / 800, 0.7, 1.4);
  }
  resize();
  function reset(g) {
    for (let c of characters)
      scene.remove(c.o, c.sh, c.bubble), c.o.traverse((o) => {
        o.geometry && !Object.values(geo).includes(o.geometry) && o.geometry.dispose();
      }), c.bubble.material.dispose();
    characters.length = 0;
    for (let p of g.players) {
      let c = fox(scene, p.skin, p.gun);
      c.sh = shadow(p.x, p.z, 1.03), c.bubble = new T.Mesh(geo.round, new T.MeshBasicMaterial({ color: aqua, wireframe: !0, transparent: !0, opacity: 0.22 })), c.bubble.scale.set(1.56, 1.7, 1.56), scene.add(c.bubble), characters.push(c);
    }
    fx.length = 0, clock = 0, shake = 0;
  }
  let count = 0;
  function sprite(k, color2, x, y, z, size, sy = size, sz = size) {
    let o = pool[count++];
    return o || (o = new T.Mesh(geo[k], mat(color2)), scene.add(o), pool.push(o)), o.geometry = geo[k], o.material = mat(color2), o.visible = !0, o.position.set(x, y, z), o.scale.set(size, sy, sz), o.rotation.set(0, 0, 0), o;
  }
  function event(e, me, settings) {
    settings.shake && (e.to === me && e.type === "hit" && (shake = 0.19), e.id === me && ["dash", "nova"].includes(e.type) && (shake = 0.17));
    let colors = { nova: 16706373, blast: 5963775, dash: aqua, kill: 16757037, hit: 16769454, loot: e.heal ? 6881149 : aqua, spawn: 15662847, warp: aqua };
    if (!colors[e.type]) return;
    let n = e.type === "hit" ? 5 : e.type === "kill" ? 24 : 13, y = terrain(e.x, e.z) + 1.1;
    ["nova", "blast"].includes(e.type) && fx.push({ ring: e.type === "nova" ? 11 : 5.4, x: e.x, z: e.z, y, age: 0, life: 0.43, color: colors[e.type] });
    for (let i = 0; i < n; i++) fx.push({ x: e.x, z: e.z, y, age: 0, life: 0.29 + rand() * 0.37, vx: rand() * 10 - 5, vy: rand() * 7, vz: rand() * 10 - 5, color: i % 3 ? colors[e.type] : 16777215 });
    e.type === "hit" && e.id === me && fx.push({ text: e.amount, x: e.x, z: e.z, y: y + 1.9, age: 0, life: 0.65 });
  }
  function project(x, y, z) {
    return dot.set(x, y, z).project(camera), dot.z < 0 || dot.z > 1 || Math.abs(dot.x) > 1.15 || Math.abs(dot.y) > 1.23 ? null : [(dot.x + 1) * w * 0.5, (1 - dot.y) * h * 0.5];
  }
  function text(str, x, y, size, color2 = "#fff") {
    ctx.font = "900 " + size + "px Barlow, sans-serif", ctx.textAlign = "center", ctx.lineJoin = "round", ctx.strokeStyle = "#14203d", ctx.lineWidth = size * 0.22, ctx.strokeText(str, x, y), ctx.fillStyle = color2, ctx.fillText(str, x, y);
  }
  function render(g, me, yaw, dt, tactical, pitch = 0) {
    let p = g.players[me];
    clock += dt, count = 0, shake = Math.max(0, shake - dt * 1.24), ctx.clearRect(0, 0, w, h);
    let px = p.x, pz = p.z, py = terrain(px, pz) + p.y * 0.68, back = tactical ? 9 : 8.15, up = tactical ? 18 : 5.25 + pitch, u = Math.sin(yaw), v = -Math.cos(yaw);
    camera.position.set(px - u * back + shake * (rand() - 0.5), py + up + shake * (rand() - 0.5), pz - v * back), camera.lookAt(px + u * (tactical ? 3 : 6.6), py + (tactical ? 0 : 0.96), pz + v * (tactical ? 3 : 6.6)), sky.position.copy(camera.position), camera.updateMatrixWorld(), arches.forEach((bar, i) => {
      let a = Math.PI * i / 2, dx = Math.sin(a), dz = Math.cos(a), along = px * dx + pz * dz, behind = camera.position.x * dx + camera.position.z * dz, side = px * dz - pz * dx;
      bar.visible = !(Math.min(along, behind) < 6.7 && Math.max(along, behind) > 3.25 && Math.abs(side) < 10.4 && Math.abs(along - 5) < 10);
    }), idol.visible = Math.hypot(px, pz) > (tactical ? 13 : 10);
    for (let { o, p: b } of props) {
      let a = (b.x - px) * u + (b.z - pz) * v;
      o.visible = !(a < 0.45 && a > -back - b.r - 1 && Math.abs((b.x - px) * v - (b.z - pz) * u) < b.r * 1.48 + 1.39 && (!tactical || b.h + 2.2 > Math.max(0.5, -a * up / back - 1.2)));
    }
    drops.forEach(({ o, s }, i) => {
      o.visible = s.visible = !g.items[i], o.position.y = terrain(o.position.x, o.position.z) + 1.22 + Math.sin(clock * 3 + i) * 0.22, o.rotation.y = clock * 2 + i;
    }), gates.forEach((o) => o.children.forEach((a, i) => {
      let f = (clock * 0.56 + i / 3) % 1;
      a.scale.set(2 * f, 2 * f, 0.4), a.position.z = 0.5 - f;
    }));
    let focus = target(g, p, yaw, 0.56, blasters[p.gun].life * 37), leader = rank(g)[0];
    for (let q of g.players) {
      let c = characters[q.id], t = clock * 13 + q.id, y = terrain(q.x, q.z), jump = q.y > 0.04, run = q.moving > 0.2;
      if (c.o.visible = c.sh.visible = q.hp > 0, c.bubble.visible = q.shield > 0 && q.hp > 0, !c.o.visible) continue;
      let b = q.dash ? 0.19 : run ? Math.abs(Math.sin(t)) * 0.093 : 0.032 * Math.sin(t * 0.27);
      c.o.position.set(q.x, y + q.y + b, q.z), c.o.rotation.y = q.id === me ? -yaw : -q.yaw, c.body.rotation.z = q.flinch ? Math.sin(q.flinch * 26) * 0.12 : 0, c.body.rotation.x = q.dash ? -0.39 : run ? -0.105 : 0, c.sh.position.set(q.x, y + 0.092, q.z), c.sh.rotation.x = -Math.atan(terrain(q.x, q.z + 0.5) - terrain(q.x, q.z - 0.5)), c.sh.rotation.z = Math.atan(terrain(q.x + 0.5, q.z) - terrain(q.x - 0.5, q.z)), c.bubble.position.set(q.x, y + q.y + 1.25, q.z);
      for (let { leg, arm, s } of c.limbs) {
        let gait = jump ? 0.73 : run ? Math.sin(t) * 0.83 : 0;
        leg.rotation.x = gait * s, arm.rotation.x = q.fire && s === 1 ? 1.5 : -gait * s * 0.85 + 0.14, arm.rotation.z = (jump ? 1.28 : 0.3) * s;
      }
      if (c.tail.rotation.y = Math.sin(t * 0.48) * 0.45 + 0.21, c.tail.rotation.x = Math.cos(t * 0.44) * 0.1, c.scarf.rotation.x = Math.cos(t * 0.54) * 0.16 + (run ? 0 : 0.34), q.id === me || !p.hp) continue;
      let d = dist(p, q);
      if (d > 44) continue;
      let onScreen = project(q.x, y + q.y + 3.41, q.z);
      if (onScreen) {
        let [x, z] = onScreen, width = clamp(960 / (d + 4), 44, 85) * scale, color2 = q.shield ? "#45edff" : q === focus ? "#ffdb38" : "#ff4e67";
        if (text((leader === q && q.k ? "★ " : "") + q.name, x, z - 5, Math.max(12, 15 * scale), leader === q && q.k ? "#ffd73f" : "#fff"), ctx.fillStyle = "#121b37", ctx.fillRect(x - width / 2 - 2, z - 1, width + 4, 8), ctx.fillStyle = color2, ctx.fillRect(x - width / 2, z + 1, width * q.hp / 100, 4), q === focus) {
          let mid = project(q.x, y + q.y + 1.5, q.z);
          if (mid) {
            ctx.lineWidth = 3, ctx.strokeStyle = "#ffea6a";
            for (let i = 0; i < 4; i++)
              ctx.beginPath(), ctx.arc(...mid, width * 0.47, i * 1.571 + 0.39, i * 1.571 + 1.18), ctx.stroke();
          }
        }
      } else if (d < 20) {
        let a = turn(angle(p, q) - yaw);
        ctx.save(), ctx.translate(w * 0.5 + Math.sin(a) * Math.min(w * 0.38, h * 0.45), h * 0.51 - Math.cos(a) * h * 0.32), ctx.rotate(a), ctx.beginPath(), ctx.moveTo(0, -11), ctx.lineTo(-8, 7), ctx.lineTo(8, 7), ctx.closePath(), ctx.fillStyle = "#ff4960", ctx.fill(), ctx.lineWidth = 2, ctx.strokeStyle = "#fff", ctx.stroke(), ctx.restore();
      }
    }
    if (!focus && p.hp) {
      let pos = project(p.x + u * 15, terrain(p.x + u * 15, p.z + v * 15) + 1.35, p.z + v * 15);
      pos && (ctx.beginPath(), ctx.arc(pos[0], pos[1], 4.4, 0, TAU), ctx.strokeStyle = "#fff", ctx.lineWidth = 2, ctx.stroke());
    }
    for (let s of g.shots) {
      let y = terrain(s.x, s.z) + s.y + 1.32, col = s.id === me ? blasters[p.gun].tone : 16729191;
      sprite("ball", 16777215, s.x, y, s.z, 0.245);
      for (let i = 1; i < 5; i++) sprite("spike", col, s.x - s.vx * i * 0.011, y, s.z - s.vz * i * 0.011, 0.35 - i * 0.051);
    }
    for (let e of g.echoes) {
      let y = terrain(e.x, e.z), color2 = e.id === me ? aqua : red;
      sprite("ring", color2, e.x, y + 0.24, e.z, 5.3, 5.3, 0.44).rotation.x = Math.PI / 2, sprite("spike", color2, e.x, y + 1.3, e.z, e.left, 1.35, e.left).rotation.y = clock * 7;
    }
    for (let k = fx.length - 1; k >= 0; k--) {
      let f = fx[k], t = f.age += dt, l = t / f.life;
      if (l >= 1) {
        fx.splice(k, 1);
        continue;
      }
      if (f.text) {
        let s = project(f.x, f.y + t * 3, f.z);
        s && text(f.text, ...s, 24 * scale, "#fff476");
      } else if (f.ring) {
        let r = f.ring * Math.sqrt(l);
        sprite("ring", f.color, f.x, f.y, f.z, r, r, 1.65).rotation.x = Math.PI / 2;
      } else sprite("spike", f.color, f.x + f.vx * t, f.y + f.vy * t - 8 * t * t, f.z + f.vz * t, 0.166 * (1 - l));
    }
    for (let i = count; i < pool.length; i++) pool[i].visible = !1;
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((o) => {
      o.geometry && o.geometry.dispose(), o.material && o.material.dispose();
    }), renderer.dispose?.();
  }
  return { reset, resize, render, event, dispose, map: mapId };
}
var gold, navy, white, aqua, red, geo, dot, whiteLight, seed, mats, init_world = __esm({
  "public/game/world.mjs"() {
    "use strict";
    init_sim();
    init_shop();
    init_software();
    init_sim();
    gold = 16756260, navy = 1646654, white = 16774879, aqua = 2490367, red = 16717890, geo = { box: new T.BoxGeometry(), ball: new T.DodecahedronGeometry(1, 0), round: new T.IcosahedronGeometry(1, 1), spike: new T.OctahedronGeometry(1), pipe: new T.CylinderGeometry(1, 1, 1, 9), cone: new T.ConeGeometry(1, 1, 8), pyr: new T.ConeGeometry(1, 1, 4), ring: new T.TorusGeometry(1, 0.1, 6, 24), donut: new T.TorusGeometry(1, 0.23, 6, 12) }, dot = new T.Vector3(), whiteLight = new T.MeshLambertMaterial({ vertexColors: !0, flatShading: !0, side: T.DoubleSide }), seed = 42;
    mats = /* @__PURE__ */ new Map();
  }
});

// public/game/main.mjs
init_shop();
init_sim();

// public/game/icons.mjs
var icon = { Volume2: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume2 lucide-volume-2" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path></svg>', VolumeX: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><line x1="22" x2="16" y1="9" y2="15"></line><line x1="16" x2="22" y1="9" y2="15"></line></svg>', Settings: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings" aria-hidden="true"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"></path><circle cx="12" cy="12" r="3"></circle></svg>', Maximize: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M21 8V5a2 2 0 0 0-2-2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path><path d="M16 21h3a2 2 0 0 0 2-2v-3"></path></svg>', Minimize: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"></path><path d="M21 8h-3a2 2 0 0 1-2-2V3"></path><path d="M3 16h3a2 2 0 0 1 2 2v3"></path><path d="M16 21v-3a2 2 0 0 1 2-2h3"></path></svg>', Trophy: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trophy" aria-hidden="true"><path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"></path><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"></path><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"></path><path d="M4 22h16"></path><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"></path><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"></path></svg>', Play: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>', Users: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle></svg>', Gamepad2: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-gamepad2 lucide-gamepad-2" aria-hidden="true"><line x1="6" x2="10" y1="11" y2="11"></line><line x1="8" x2="8" y1="9" y2="13"></line><line x1="15" x2="15.01" y1="12" y2="12"></line><line x1="18" x2="18.01" y1="10" y2="10"></line><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"></path></svg>', Map: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map" aria-hidden="true"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"></path><path d="M15 5.764v15"></path><path d="M9 3.236v15"></path></svg>', Pencil: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path><path d="m15 5 4 4"></path></svg>', X: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>', ChevronRight: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>', ArrowUp: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg>', Copy: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>', Plus: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>', Crown: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-crown" aria-hidden="true"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"></path><path d="M5 21h14"></path></svg>', Heart: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"></path></svg>', Star: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg>', Skull: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skull" aria-hidden="true"><path d="m12.5 17-.5-1-.5 1h1z"></path><path d="M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z"></path><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="12" r="1"></circle></svg>', Zap: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap" aria-hidden="true"><path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"></path></svg>', Footprints: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-footprints" aria-hidden="true"><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"></path><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"></path><path d="M16 17h4"></path><path d="M4 13h4"></path></svg>', Timer: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-timer" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>', Crosshair: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-crosshair" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="22" x2="18" y1="12" y2="12"></line><line x1="6" x2="2" y1="12" y2="12"></line><line x1="12" x2="12" y1="6" y2="2"></line><line x1="12" x2="12" y1="22" y2="18"></line></svg>', Pause: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg>', Sparkles: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path><path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle></svg>', CircleHelp: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-question-mark" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>', Swords: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-swords" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"></polyline><line x1="13" x2="19" y1="19" y2="13"></line><line x1="16" x2="20" y1="16" y2="20"></line><line x1="19" x2="21" y1="21" y2="19"></line><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"></polyline><line x1="5" x2="9" y1="14" y2="18"></line><line x1="7" x2="4" y1="17" y2="20"></line><line x1="3" x2="5" y1="19" y2="21"></line></svg>', RotateCcw: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>', Home: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-house" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>', Volume1: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume1 lucide-volume-1" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path></svg>', Download: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download" aria-hidden="true"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>', MousePointer2: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mouse-pointer2 lucide-mouse-pointer-2" aria-hidden="true"><path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"></path></svg>', Flame: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-flame" aria-hidden="true"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"></path></svg>', Send: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-send" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"></path><path d="m21.854 2.147-10.94 10.939"></path></svg>', Check: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>', Shield: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>', PersonStanding: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-person-standing" aria-hidden="true"><circle cx="12" cy="5" r="1"></circle><path d="m9 20 3-6 3 6"></path><path d="m6 8 6 2 6-2"></path><path d="M12 10v4"></path></svg>', Move: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move" aria-hidden="true"><path d="M12 2v20"></path><path d="m15 19-3 3-3-3"></path><path d="m19 9 3 3-3 3"></path><path d="M2 12h20"></path><path d="m5 9-3 3 3 3"></path><path d="m9 5 3-3 3 3"></path></svg>', Target: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-target" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>', Gem: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-gem" aria-hidden="true"><path d="M10.5 3 8 9l4 13 4-13-2.5-6"></path><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"></path><path d="M2 9h20"></path></svg>', Compass: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-compass" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"></path></svg>', Radio: '<svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg>' };

// public/game/platform.mjs
init_shop();

// public/game/main.mjs
var $ = (id) => document.getElementById(id);
async function mount() {
  let bridge = window.riftStartup.bridge, profileSave;
  await window.riftStartup.initial, await bridge.whenActive();
  let settings = bridge.settings, hostPaused = !1, hostAudio = bridge.enabled, master = null, effects = /* @__PURE__ */ new Set(), timers = /* @__PURE__ */ new Map();
  function later(fn, delay) {
    let key = { fn, delay, start: performance.now() }, run = () => {
      timers.delete(key), hostPaused || fn();
    };
    return key.run = run, timers.set(key, setTimeout(run, delay)), key;
  }
  function cancelTimer(k) {
    k && (clearTimeout(timers.get(k)), timers.delete(k));
  }
  function save() {
    return bridge.save();
  }
  function syncStatus(ok) {
    let status = $("saveStatus");
    status.hidden = ok, ok || (status.textContent = "Cloud save unavailable");
  }
  function audioGate() {
    let stop = !hostAudio || hostPaused || !settings.sound || muted;
    if (master && (master.gain.value = stop ? 0 : 1), stop) for (let oscillator of effects)
      try {
        oscillator.stop();
      } catch {
      }
  }
  let earnedKills = 0, wantClip = !1, rec = null, savedVideo = null, recordFail = !1, safe = (s) => String(s).replace(/[^a-zA-Z0-9_ -]/g, "").trim().slice(0, 14) || "Player", tile = (id, label, icon2) => `<button type="button" id="${id}" aria-label="${label}" title="${label}" class="tile">${icon[icon2]}</button>`, btn = (id, text, icon2, primary = !1) => `<button type="button" id="${id}" class="menuButton ${primary ? "primary" : ""}">${icon[icon2] || ""}${text}</button>`, codeColor = (i) => "#" + skins[i].toString(16).padStart(6, "0"), touch = !0, world, g, me = 0, session = 0, screen = "home", panel = "", paused = !1, lastSeq = 0, matchStart = 0, after = 0, tactical = !1, yaw = 0, pitch = 0, nudge = 0, busy = !1, controlsVisible = !0, lastTime, raf = 0, camDrag = null, shotsHeld = !1, notifyUntil = 0, joystick = [0, 0], joystickID = null, keys = {}, actions = {}, fireTap = !1, cueTimer, ctx, muted = !1, html = `
<section id="home" aria-label="Rift Rush main menu">
 <div id="sparkles"></div><div id="saveStatus" role="status" hidden></div>
 <div id="top">
  <button class="profile" id="profile" aria-label="Career stats"><span class="avatar"><img src="./fox.svg" alt=""></span><span><span class="profileName"><span id="playerName"></span></span><span class="level"><span id="level"></span><span class="track"><i id="xp"></i></span></span></span></button>
  <nav><button id="points" class="wallet" aria-label="Kill point balance and store">${icon.Gem}<span id="coins">0 KP</span></button>${tile("records", "Career stats", "Trophy")}${tile("options", "Settings", "Settings")}</nav>
 </div>
 <div id="menu">
  <img id="logo" src="./logo.svg" alt="Rift Rush" draggable="false">
  <div id="buttons">${btn("play", "Play", "Play", !0)}${btn("store", "Store", "Gem")}${btn("guide", "How to play", "Gamepad2")}</div>
 </div>
 <button id="mapButton" aria-label="Explore Wild Isles map"><span id="mapName">Wild Isles</span><span class="tile">${icon.Map}</span></button>
</section>
<section id="arena" aria-label="Wild Isles match" hidden class="${touch ? "touch" : ""}">
 <canvas id="view"></canvas><canvas id="float"></canvas><div id="shade"></div>
 <div id="hud">
  <div class="glass" id="health"><div class="between"><span id="myName"></span><span id="hp"></span></div><div class="hpbar"><i id="life"></i></div></div>
  <div class="glass" id="time"><b id="timer"></b><span>${icon.Skull}<span id="score"></span></span></div>
  <button class="glass" id="radar" aria-label="Island map"><canvas id="mini" width="380" height="380"></canvas></button>
  ${tile("pause", "Pause or open match menu", "Pause")}
  <div id="feed"></div><div id="banner"></div><div id="toast"></div>
  <span class="recLamp" id="recLamp" hidden>● REC</span><div id="notice" class="glass" hidden></div>
  <button id="standings" class="glass">${icon.Trophy}<span id="place"></span></button>
  <div id="joy"><b></b></div>
  <div id="powers">
   <button class="glass power" id="dash" aria-label="Echo Dash">${icon.Zap}<span>Dash</span><strong id="dashText"></strong></button>
   <button class="glass" id="jumpBtn" aria-label="Jump">${icon.ArrowUp}</button>
   <button class="glass power" id="nova" aria-label="Rift Nova">${icon.Sparkles}<span>Nova</span><strong id="novaText"></strong></button>
   <button id="fire" aria-label="Fire crystal bolts">${icon.Crosshair}</button>
  </div>
 </div>
</section>
<div id="cover" hidden><section id="dialog" role="dialog" aria-modal="true" aria-labelledby="title"><div class="between"><h2 id="title"></h2>${tile("close", "Close", "X")}</div><div id="content"></div></section></div>`;
  $("game").innerHTML = html, $("close").classList.add("close"), $("records").classList.add("gold"), $("sparkles").innerHTML = Array.from({ length: 19 }, (_, i) => `<i style="left:${Math.random() * 98}%;animation-duration:${6 + Math.random() * 10}s;animation-delay:-${Math.random() * 10}s"></i>`).join("");
  function syncProfile() {
    $("playerName").textContent = settings.named ? safe(settings.name) : "Player", $("mapName").textContent = maps[settings.map].name, $("mapButton").setAttribute("aria-label", "Choose map, " + maps[settings.map].name), $("coins").textContent = settings.points + " KP", $("level").textContent = "LV. " + (1 + Math.floor(settings.xp / 500)), $("xp").style.width = settings.xp % 500 / 5 + "%", $("profile").querySelector("img").style.filter = fur(settings.skin);
  }
  syncProfile();
  function wake() {
    if (!(!settings.sound || hostPaused || !hostAudio))
      try {
        ctx ?? (ctx = new (window.AudioContext || window.webkitAudioContext)()), master || (master = ctx.createGain(), master.connect(ctx.destination)), audioGate(), ctx.state === "suspended" && ctx.resume().catch(() => {
        });
      } catch {
      }
  }
  function tone(hz, to, len = 0.1, vol = 0.05, kind = "sine", delay = 0) {
    if (!master || !settings.sound || muted || hostPaused || !hostAudio) return;
    let t = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = kind, osc.frequency.setValueAtTime(hz, t), osc.frequency.exponentialRampToValueAtTime(to, t + len), gain.gain.setValueAtTime(vol, t), gain.gain.exponentialRampToValueAtTime(1e-4, t + len), osc.connect(gain), gain.connect(master), effects.add(osc), osc.onended = () => effects.delete(osc), osc.start(t), osc.stop(t + len + 0.01);
  }
  function chime(notes) {
    notes.forEach((f, i) => tone(f, f * 1.03, 0.28, 0.082, "triangle", i * 0.085));
  }
  document.addEventListener("pointerdown", (e) => {
    wake(), e.target.closest("button") && tone(490, 740, 0.082, 0.047);
  }, !0);
  function show(id, title, content, wide = !1) {
    $("home").inert = !0, $("arena").inert = !0, panel = id, $("cover").hidden = !1, $("title").textContent = title, $("dialog").classList.toggle("wide", wide), $("content").innerHTML = content, $("dialog").scrollTop = 0, $("close").hidden = id === "loading", $("close").focus({ preventScroll: !0 });
  }
  function hide() {
    $("home").inert = !1, $("arena").inert = !1, panel = "", $("cover").hidden = !0, $("content").innerHTML = "", document.activeElement?.blur();
  }
  function close() {
    if (!(panel === "loading" || panel === "cloudError")) {
      if (screen === "playing") {
        panel === "pause" || panel === "board" ? resume() : pauseGame();
        return;
      }
      if (screen === "results") {
        home();
        return;
      }
      hide();
    }
  }
  $("cover").onclick = (e) => {
    e.target === $("cover") && close();
  }, $("close").onclick = close, $("profile").onclick = () => $("records").click();
  function fur(i) {
    return "hue-rotate(" + outfits[i].hue + "deg)" + (i === 6 ? " saturate(.24)" : "");
  }
  let cardArt = (k, i) => k === "skin" ? `<img class="shopArt" src="./fox.svg" alt="" style="filter:${fur(i)}">` : `<svg class="shopArt" viewBox="0 0 94 68" aria-hidden="true" style="color:#${blasters[i].tone.toString(16).padStart(6, "0")}"><g stroke="#0d1932" stroke-width="3" stroke-linejoin="round" transform="rotate(-18 45 36)">
 <path fill="#d39d4a" d="M16 26H53L55 43H39L31 58H16L21 40H14Z"/>
 <path fill="#7584b3" d="M7 19H55L67 29L58 44H13L6 36Z"/>
 <path fill="currentColor" d="M49 20H72L86 31L72 42H49Z"/>
 <path fill="#274067" d="M46 15H58V47H46ZM11 21H42V38H11Z"/>
 <path fill="currentColor" stroke-width="2" d="M14 24H36L30 33H14Z"/>
 ${i === 1 ? '<path fill="currentColor" d="M59 24L66 8L86 14L72 25ZM58 38L69 54L85 50L74 37Z"/>' : i === 2 ? '<path fill="currentColor" d="M33 6L48 6L35 23L45 23L19 49L27 30L17 30Z"/>' : i === 3 ? '<circle cx="64" cy="31" r="20" fill="#f6aa21"/><circle cx="64" cy="31" r="14" fill="currentColor"/><circle cx="61" cy="27" r="6" fill="white" stroke="none"/>' : ""}
 </g></svg>`;
  function shop(k = "skin") {
    let items = catalog[k], bag = settings.owned[k];
    show("shop", "Store", `<div class="between"><p>10 kill points per kill</p><b class="wallet">${icon.Gem} ${settings.points} KP</b></div>
 <div class="switch" id="tabs"><button data-tab="skin" aria-pressed="${k === "skin"}">Skins</button><button data-tab="gun" aria-pressed="${k === "gun"}">Guns</button></div>
 <div class="products ${k}">${items.map((o, i) => `<button class="product ${settings[k] === i ? "active" : ""}" data-item="${i}" style="--accent:${k === "skin" ? codeColor(i) : "#" + o.tone.toString(16).padStart(6, "0")}">${cardArt(k, i)}<b>${o.name}</b>${o.desc ? `<small>${o.desc}</small>` : ""}<span>${settings[k] === i ? "Equipped" : bag.includes(i) ? "Equip" : o.price + " KP"}</span></button>`).join("")}</div>
 <p class="fine">Earn KP in matches and spend them here.</p>`, !0), document.querySelectorAll("[data-tab]").forEach((el) => el.onclick = () => shop(el.dataset.tab)), document.querySelectorAll("[data-item]").forEach((el) => el.onclick = () => {
      let i = +el.dataset.item, item = items[i], commit = () => {
        equip(settings, k, i, !0) && (save(), syncProfile(), chime([523, 784]), shop(k));
      };
      if (bag.includes(i)) {
        commit();
        return;
      }
      let short = item.price - settings.points;
      show("item", item.name, `<div class="displayItem">${cardArt(k, i)}</div>
  ${k === "gun" ? `<p>${item.desc}. Each attack sends ${item.count === 1 ? "one bolt" : item.count + " bolts"} for ${item.damage} damage ${item.count === 1 ? "" : "each"}.</p>` : "<p>Fox skin with matching scarf.</p>"}
  <div class="between">Price <b class="wallet">${item.price} KP</b></div><div class="between">Your balance <b>${settings.points} KP</b></div>
  ${short > 0 ? `<p class="note">Get ${Math.ceil(short / 10)} more kill${short > 10 ? "s" : ""} to unlock ${item.name}.</p>` : btn("purchase", "Buy & equip", "Gem", !0)}
  ${btn("cancel", "Back to store", "RotateCcw")}`), $("purchase") && ($("purchase").onclick = commit), $("cancel").onclick = () => shop(k);
    });
  }
  $("store").onclick = () => shop();
  let terrainCards = () => `<div class="maps">${maps.map((m, i) => `<button data-map="${i}" aria-pressed="${i === settings.map}"><img src="./map${i}.webp" alt=""><b>${m.name}</b></button>`).join("")}</div><p id="mapAbout">${maps[settings.map].about}</p>`;
  function bindMaps() {
    for (let b of document.querySelectorAll("[data-map]")) b.onclick = () => {
      settings.map = +b.dataset.map, save(), syncProfile(), document.querySelectorAll("[data-map]").forEach((q) => q.setAttribute("aria-pressed", q === b)), $("mapAbout").textContent = maps[settings.map].about;
    };
  }
  function matchSetup(mapsOnly = !1) {
    show("setup", mapsOnly ? "Choose map" : "Solo match", `${terrainCards()}
 ${mapsOnly ? "" : `<div class="between"><h3>Bot difficulty</h3><span class="caption">7 bots</span></div>
 <div class="switch">${["Easy", "Normal", "Hard"].map((s, i) => `<button data-level="${i}" aria-pressed="${settings.difficulty === i}">${s}</button>`).join("")}</div>
 <div class="between"><span class="loadout">${icon.Crosshair} ${blasters[settings.gun].name}</span></div>`}
 ${btn("begin", mapsOnly ? "Done" : "Start match", mapsOnly ? "Check" : "Play", !0)}`, !0), bindMaps();
    for (let b of document.querySelectorAll("[data-level]")) b.onclick = () => {
      settings.difficulty = +b.dataset.level, save(), document.querySelectorAll("[data-level]").forEach((q) => q.setAttribute("aria-pressed", q === b));
    };
    $("begin").onclick = () => {
      mapsOnly ? hide() : (wantClip = !1, solo());
    };
  }
  $("points").onclick = () => shop();
  function endClip() {
  }
  function clipLink() {
  }
  function options() {
    let select = (key, label, values) => `<div class="between"><label for="${key}">${label}</label><select id="${key}">${values.map((v, i) => `<option value="${i}" ${i === +settings[key] ? "selected" : ""}>${v}</option>`).join("")}</select></div>`;
    show("settings", "Settings", `${select("detail", "Graphics", ["Performance", "Balanced", "High"])}${screen === "home" ? select("difficulty", "Solo bots", ["Easy", "Normal", "Hard"]) : ""}${select("shake", "Screen shake", ["Off", "On"])}${select("audioFlag", "Sound effects", ["Off", "On"])}<div class="between"><label for="sensitivity">Look sensitivity</label><input type="range" min=".4" max="2" step=".1" id="sensitivity" value="${settings.sensitivity}"></div>${btn("apply", "Apply", "Check", !0)}<div class="clipSlot"></div>`), $("audioFlag").value = +settings.sound, $("apply").onclick = () => {
      settings.detail = +$("detail").value, settings.shake = !!+$("shake").value, settings.sound = !!+$("audioFlag").value, $("difficulty") && (settings.difficulty = +$("difficulty").value), settings.sensitivity = +$("sensitivity").value, world?.resize(settings.detail), save(), audioGate(), syncProfile(), close();
    };
  }
  $("options").onclick = options, $("records").onclick = () => {
    show("records", "Career stats", `<div class="stats">${[["Matches", settings.matches], ["Victories", settings.wins], ["Total kills", settings.kills], ["Best streak", settings.best]].map(([l, v]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("")}</div><div class="note"><div class="between">Level ${Math.floor(settings.xp / 500) + 1}<span class="gold">${settings.xp} XP</span></div><p>Earn 10 XP per kill, 25 per completed match and 50 for a win. Your score is your best streak.</p></div>${btn("done", "Done", "Check", !0)}`), $("done").onclick = close;
  };
  function guide() {
    show("guide", "How to play", `<p>First to <b class="gold">12 kills</b> wins. After 3 minutes, most kills wins. Ties favor fewer deaths, then more damage. Respawn after 3 seconds.</p><div class="controls">${(touch ? [["Move", "Left stick"], ["Aim", "Swipe right side"], ["Fire", "Hold target"], ["Jump", "Up button"], ["Dash", "Bolt"], ["Nova", "Stars"]] : [["Move", "W A S D"], ["Aim", "Mouse / ← →"], ["Fire", "Hold click / F"], ["Jump", "Space"], ["Echo Dash", "Shift"], ["Rift Nova", "E"], ["Camera", "C"], ["Scores", "Tab"], ["Record", "V"], ["Map", "M"]]).map(([k, v]) => `<div>${k}<kbd>${v}</kbd></div>`).join("")}</div><div class="note">
 <div class="rule">${icon.Crosshair}<span>Face a rival to lock on. Hold fire to launch crystal bolts. A kill restores 24 health.</span></div>
 <div class="rule">${icon.Zap}<span>Dash to dodge. Your echo explodes behind you after a short delay.</span></div>
 <div class="rule">${icon.Gem}<span>Grab crystals or land hits to charge Nova. At 100%, blast nearby rivals for 65 damage.</span></div>
 <div class="rule">${icon.Heart}<span>Red crosses heal you. Gold gates warp you to the opposite island.</span></div></div>${btn("done", "Got it", "Check", !0)}`, !0), $("done").onclick = close;
  }
  $("guide").onclick = guide;
  function map(canvas, full = !1) {
    if (!canvas) return;
    let ctx2 = canvas.getContext("2d"), n = canvas.width, s = n / 150;
    ctx2.clearRect(0, 0, n, n), ctx2.save(), ctx2.translate(n / 2, n / 2), ctx2.scale(s, s);
    let circle = (x, z, r, color2) => {
      ctx2.fillStyle = color2, ctx2.beginPath(), ctx2.arc(x, z, r, 0, TAU), ctx2.fill();
    };
    ctx2.fillStyle = g?.map === 1 ? "#6ccdfa" : "#d49750", g?.map === 2 && (ctx2.save(), ctx2.rotate(Math.PI / 4), ctx2.strokeStyle = "#d7754e", ctx2.lineWidth = 6.8, ctx2.strokeRect(-38, -38, 76, 76), ctx2.restore()), ctx2.fillRect(-54, -4, 108, 8), ctx2.fillRect(-4, -54, 8, 108);
    for (let [x, z, r, name, col] of islands)
      circle(x, z + 1.6, r + 0.4, "#23546f"), circle(x, z, r, "#" + col.toString(16));
    for (let b of blocks) circle(b.x, b.z, b.r + 0.2, "#335c49");
    for (let l of portals) circle(l.x, l.z, 2.7, "#ffc224");
    if (full)
      for (let [x, z, r, name] of islands)
        ctx2.font = "900 6px Barlow", ctx2.lineWidth = 1.65, ctx2.textAlign = "center", ctx2.strokeStyle = "#102045", ctx2.strokeText(name, x, z + 2), ctx2.fillStyle = "white", ctx2.fillText(name, x, z + 2);
    if (g && screen === "playing") {
      for (let q of g.players) q.id !== me && q.hp > 0 && (circle(q.x, q.z, 3.45, "#8a1237"), circle(q.x, q.z, 2.42, "#ff445f"));
      let p = g.players[me];
      ctx2.translate(p.x, p.z), ctx2.rotate(yaw), ctx2.fillStyle = "white", ctx2.strokeStyle = "#141f44", ctx2.lineWidth = 1.8, ctx2.beginPath(), ctx2.moveTo(0, -7), ctx2.lineTo(-5, 5), ctx2.lineTo(0, 3), ctx2.lineTo(5, 5), ctx2.closePath(), ctx2.fill(), ctx2.stroke();
    }
    ctx2.restore();
  }
  function atlas() {
    show("atlas", maps[g.map].name, `<canvas id="atlas" width="750" height="750"></canvas><div class="rule">${icon.Compass}<span>Cross the bridges to explore all five islands. The gold portals link north to south and east to west.</span></div>${btn("done", screen === "playing" ? "Return to match" : "Back to menu", "Check", !0)}`), map($("atlas"), !0), $("done").onclick = () => screen === "playing" ? resume() : hide();
  }
  $("mapButton").onclick = () => matchSetup(!0), $("radar").onclick = () => {
    pauseGame(), atlas();
  };
  async function prepare(mapId2) {
    if (world && world.map !== mapId2 && (world.dispose(), world = null), !world) {
      let m = await Promise.resolve().then(() => (init_world(), world_exports));
      await bridge.whenActive(), world = m.createWorld($("view"), $("float"), settings.detail);
    }
  }
  function grab() {
    if (!(touch || document.pointerLockElement || !$("arena").requestPointerLock || panel))
      try {
        $("arena").requestPointerLock()?.catch(() => {
        });
      } catch {
      }
  }
  function release() {
    document.pointerLockElement && document.exitPointerLock?.();
  }
  function clearControls() {
    keys = {}, actions = {}, camDrag = null, shotsHeld = !1, fireTap = !1, resetStick();
  }
  async function launch(data, guard) {
    show("loading", "Entering " + maps[data.map].name, "<p>Loading the 3D world…</p>");
    try {
      if (await prepare(data.map), await bridge.whenActive(), session !== guard) return;
      g = data, earnedKills = 0, world.reset(g), world.resize(settings.detail);
    } catch (e) {
      bridge?.error(), console.warn("Renderer:", e), home(), show("graphics", "Graphics unavailable", "<p>This browser could not start 3D rendering. Reload the game and try the Performance setting.</p>");
      return;
    }
    hide(), screen = "playing", $("home").hidden = !0, $("arena").hidden = !1, paused = !1, clearControls(), tactical = !1, pitch = 0, yaw = g.players[me].yaw, lastTime = performance.now(), lastSeq = 0, matchStart = lastTime, $("myName").textContent = g.players[me].name, $("feed").innerHTML = "", $("toast").textContent = "", $("shade").style.opacity = 0, notifyUntil = 0, controlsVisible = !0, $("arena").setAttribute("aria-label", maps[g.map].name + " match"), recordFail = !1, savedVideo && (URL.revokeObjectURL(savedVideo.url), savedVideo = null), chime([392, 494, 587]), grab(), cancelAnimationFrame(raf), raf = requestAnimationFrame(frame);
  }
  function solo() {
    session++, me = 0, launch(create([{ name: safe(settings.name), skin: settings.skin, gun: settings.gun }], settings.difficulty, settings.map), session);
  }
  $("play").onclick = () => matchSetup();
  function home() {
    cancelAnimationFrame(raf), clearControls(), release(), screen = "home", session++, paused = !1, g = null, hide(), syncProfile(), $("arena").hidden = !0, $("home").hidden = !1;
  }
  function stopPlay() {
    paused = !0, rec?.pause(), clearControls(), release();
  }
  function resume() {
    hide(), paused = !1, rec?.resume(), lastTime = performance.now(), grab();
  }
  function pauseGame() {
    screen === "playing" && (stopPlay(), show("pause", "Paused", `${btn("resume", "Resume", "Play", !0)}<div class="row">${btn("scores", "Scores", "Trophy")}${btn("camera", tactical ? "Chase" : "Tactical", "Compass")}</div>${btn("how", "How to play", "Gamepad2")}${btn("config", "Settings", "Settings")}<div class="clipSlot"></div>${btn("quit", "Main menu", "Home")}`), $("resume").onclick = resume, $("scores").onclick = () => board(!1), $("how").onclick = guide, $("config").onclick = options, $("quit").onclick = home, $("stopRec") && ($("stopRec").onclick = () => {
      $("stopRec").hidden = !0;
    }), $("camera").onclick = () => {
      tactical = !tactical, resume();
    });
  }
  $("pause").onclick = pauseGame;
  function scores() {
    return `<div class="board"><div class="caption"><span>#</span><span>Player</span><span>K</span><span>D</span><span>DMG</span></div>${rank(g).map((p, i) => `<div class="${p.id === me ? "mine" : ""}"><span>${i + 1}</span><span>${safe(p.name)}${p.bot ? "<small>BOT</small>" : p.id === me ? "<small>YOU</small>" : ""}</span><span>${p.k}</span><span>${p.d}</span><span>${p.damage}</span></div>`).join("")}</div>`;
  }
  function board(temp) {
    stopPlay(), show("board", "Leaderboard", `<div id="table">${scores()}</div>${btn("resume", "Resume", "Play", !0)}`, !0), $("resume").onclick = resume, temp && (keys.Tab = !0);
  }
  $("standings").onclick = () => board(!1);
  function finish() {
    if (screen !== "playing") return;
    let p = g.players[me], win = rank(g)[0], victory = win.id === me, gain = 25 + p.k * 10 + 50 * victory;
    stopPlay(), screen = "results", cancelAnimationFrame(raf), settings.matches++, settings.kills += p.k, settings.best = Math.max(settings.best, p.combo), settings.wins += +victory, settings.xp += gain, save(), chime(victory ? [523, 659, 784, 1046] : [523, 392, 330]), show("results", victory ? "Victory!" : "Match complete", `<div class="between"><span class="gold">${safe(win.name)} wins with ${win.k} kills</span><b>+${gain} XP · +${p.k * 10} KP</b></div>${scores()}<div class="clipSlot"></div><div class="row">${btn("back", "Menu", "Home")}${btn("replay", "Play again", "RotateCcw", !0)}</div>`, !0), $("back").onclick = home, $("replay").onclick = () => {
      home(), matchSetup();
    };
  }
  function process(e) {
    if (e.seq <= lastSeq) return;
    lastSeq = e.seq, world.event(e, me, settings);
    let self = e.id === me;
    if (e.type === "shot" && self && tone([830, 590, 1150, 390][settings.gun], 132, 0.16, 0.058, "triangle"), e.type === "dash" && self && tone(195, 856, 0.24, 0.083, "triangle"), e.type === "jump" && self && tone(250, 420, 0.12, 0.036), e.type === "nova" && self && chime([220, 330, 660, 990]), e.type === "hit" && (self && tone(1320, 870, 0.074, 0.05), e.to === me && (tone(160, 47, 0.18, 0.086, "triangle"), $("shade").style.opacity = 1, cancelTimer(cueTimer), cueTimer = later(() => $("shade").style.opacity = 0, 190))), self && e.type === "spawn" && (yaw = e.yaw, toast("Shield active"), chime([440, 660])), self && e.type === "warp" && (toast("Rift jump"), chime([320, 540, 760, 1080])), self && e.type === "loot" && (toast(e.heal ? "+40 Health" : "+24 Nova"), chime([740, 988])), e.type === "kill") {
      let entry = document.createElement("div");
      entry.innerHTML = safe(g.players[e.id].name) + icon.Swords + safe(g.players[e.to].name), $("feed").prepend(entry), $("feed").children.length > 3 && $("feed").lastChild.remove(), later(() => entry.remove(), 4200), self && (toast("+10 KP  ·  " + (e.streak > 1 ? e.streak + "× streak  ·  " : "") + "KO  " + g.players[e.to].name, 1800), chime([554, 740, 988])), e.to === me && (tone(280, 48, 0.67, 0.085, "triangle"), nudge = e.id);
    }
  }
  function toast(message, ms = 1150) {
    $("toast").textContent = message, notifyUntil = performance.now() + ms;
  }
  function input(take) {
    let down = (k) => +!!keys[k], active = !paused, x = active ? down("KeyD") - down("KeyA") + joystick[0] : 0, z = active ? down("KeyS") - down("KeyW") + down("ArrowDown") - down("ArrowUp") + joystick[1] : 0, i = { x: x * Math.cos(yaw) - z * Math.sin(yaw), z: x * Math.sin(yaw) + z * Math.cos(yaw), yaw, shoot: active && (shotsHeld || fireTap || !!keys.KeyF), ...actions };
    return take && (actions = {}, fireTap = !1), i;
  }
  let countBefore = -1, lastHUD = 0;
  function updateHUD(now) {
    let p = g.players[me], seconds = Math.ceil(DURATION - Math.max(0, g.t)), left = Math.ceil(-g.t);
    $("timer").textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"), $("timer").style.color = seconds <= 20 ? "#ff9282" : "white", $("score").textContent = p.k + " / " + LIMIT, $("hp").textContent = p.hp + " HP", $("life").style.width = p.hp + "%", $("dashText").textContent = p.cd ? p.cd.toFixed(1) + "s" : touch ? "Ready" : "Shift", $("novaText").textContent = p.charge < 100 ? Math.floor(p.charge) + "%" : touch ? "Ready" : "E", $("dash").classList.toggle("ready", !p.cd), $("nova").classList.toggle("ready", p.charge >= 100), $("place").textContent = "#" + (rank(g).findIndex((p2) => p2.id === me) + 1) + " / 8", now > notifyUntil && ($("toast").textContent = ""), left !== countBefore && g.t < 0.7 && tone(left > 0 ? 480 : 940, left > 0 ? 480 : 1050, 0.16, 0.072), countBefore = left;
    let name = islands[Math.max(0, region(p.x, p.z))][3], banner = g.t < 0 ? left + "<small>First to " + LIMIT + " kills</small>" : g.t < 0.8 ? "Go!" : p.hp === 0 ? "Respawn in " + Math.ceil(p.dead) + "<small>KO by " + safe(g.players[nudge]?.name) + "</small>" : "";
    $("banner").innerHTML = banner;
    let tips = "";
    touch && g.t < 5 ? tips = "Drag right to look" : g.t < 6 && !touch ? tips = document.pointerLockElement ? "WASD move  ·  Hold click to fire" : "Drag to aim  ·  F to fire" : !touch && g.t < 11 ? tips = "Shift dash  ·  Space jump  ·  E Nova" : region(p.x, p.z) > 0 && (tips = name + "  ·  Gold gate to warp"), $("notice").hidden = !tips, $("notice").textContent = tips, $("table") && ($("table").innerHTML = scores()), map($("mini"));
  }
  function frame(now) {
    if (screen !== "playing" || hostPaused) return;
    let dt = clamp((now - lastTime) / 1e3, 0, 0.1);
    if (lastTime = now, !paused) {
      paused || (yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.66), advance(g, [input(!0)], dt);
      let kills = g.players[me].k;
      credit(settings, kills, earnedKills) && (earnedKills = kills, save());
      for (let e of g.events) e.seq > lastSeq && process(e);
      if (world.render(g, me, yaw, dt, tactical, pitch), now - lastHUD > 65 && (updateHUD(now), lastHUD = now), g.over) {
        finish();
        return;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function look(dx, dy) {
    yaw = turn(yaw + dx * settings.sensitivity * (touch ? 6e-3 : 35e-4)), pitch = clamp(pitch + dy * settings.sensitivity * 9e-3, -2.6, 4);
  }
  function resetStick() {
    joystick = [0, 0], joystickID = null, $("joy").firstChild.style.transform = "none";
  }
  function stick(e) {
    let b = $("joy").getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, z = e.clientY - b.top - b.height / 2, l = Math.max(39, Math.hypot(x, z));
    joystick = [x / l, z / l], $("joy").firstChild.style.transform = "translate(" + x / l * 35 + "px," + z / l * 35 + "px)";
  }
  $("joy").onpointerdown = (e) => {
    joystickID = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId), stick(e);
  }, $("joy").onpointermove = (e) => {
    e.pointerId === joystickID && stick(e);
  }, $("joy").onlostpointercapture = resetStick, $("fire").onpointerdown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId), fireTap = shotsHeld = !0;
  }, $("fire").onlostpointercapture = () => shotsHeld = !1, $("dash").onpointerdown = () => actions.dash = !0, $("jumpBtn").onpointerdown = () => actions.jump = !0, $("nova").onpointerdown = () => actions.nova = !0, $("arena").addEventListener("pointerdown", (e) => {
    if (!(panel || paused || e.target.closest("button,#joy")) && ((!touch || e.pointerType === "mouse") && e.button === 0 && (shotsHeld = fireTap = !0, grab()), !document.pointerLockElement)) {
      camDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try {
        $("arena").setPointerCapture(e.pointerId);
      } catch {
      }
    }
  }), $("arena").oncontextmenu = (e) => e.preventDefault(), document.addEventListener("mousemove", (e) => {
    screen === "playing" && !paused && document.pointerLockElement && look(e.movementX, e.movementY);
  }), document.addEventListener("pointermove", (e) => {
    !camDrag || camDrag.id !== e.pointerId || paused || document.pointerLockElement || (look(e.clientX - camDrag.x, e.clientY - camDrag.y), camDrag.x = e.clientX, camDrag.y = e.clientY);
  });
  function up(e) {
    camDrag?.id === e.pointerId && (camDrag = null), (!touch || e.pointerType === "mouse") && e.button === 0 && (shotsHeld = !1);
  }
  window.addEventListener("pointerup", up), window.addEventListener("pointercancel", up);
  let locked = !1;
  document.addEventListener("pointerlockchange", () => {
    !hostPaused && locked && !document.pointerLockElement && screen === "playing" && !paused && !panel && pauseGame(), locked = !!document.pointerLockElement;
  }), window.addEventListener("keydown", (e) => {
    if (!hostPaused) {
      if (e.key === "Escape" && panel) {
        close();
        return;
      }
      if (!(screen !== "playing" || panel || e.altKey || e.metaKey || e.ctrlKey) && (["Tab", "Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code) && e.preventDefault(), !e.repeat))
        switch (keys[e.code] = !0, e.code) {
          case "Escape":
          case "KeyP":
            pauseGame();
            break;
          case "KeyV":
            break;
          case "KeyC":
            tactical = !tactical;
            break;
          case "KeyE":
            actions.nova = !0;
            break;
          case "Space":
            actions.jump = !0;
            break;
          case "ShiftLeft":
          case "ShiftRight":
            actions.dash = !0;
            break;
          case "Tab":
            board(!0);
            break;
          case "KeyM":
            pauseGame(), atlas();
            break;
        }
    }
  }), window.addEventListener("keyup", (e) => {
    !hostPaused && e.code === "Tab" && panel === "board" && keys.Tab && resume(), delete keys[e.code];
  }), window.addEventListener("resize", () => {
    world && !hostPaused && world.resize(settings.detail);
  });
  {
    let frozenAt = 0;
    bridge.bind({
      pause() {
        hostPaused = !0, frozenAt = performance.now(), cancelAnimationFrame(raf), clearControls(), audioGate(), $("game").inert = !0, document.body.classList.add("suspended");
        for (let [key, id] of timers)
          clearTimeout(id), key.delay = Math.max(0, key.delay - frozenAt + key.start);
      },
      resume() {
        hostPaused = !1, audioGate(), $("game").inert = !1, document.body.classList.remove("suspended"), lastTime = performance.now(), notifyUntil += lastTime - frozenAt;
        for (let key of timers.keys())
          key.start = lastTime, timers.set(key, setTimeout(key.run, key.delay));
        screen === "playing" && (world.resize(settings.detail), paused && world.render(g, me, yaw, 0, tactical, pitch), cancelAnimationFrame(raf), raf = requestAnimationFrame(frame));
      },
      audio(enabled) {
        hostAudio = enabled, audioGate();
      },
      sync: syncStatus
    }), bridge.connected && !bridge.writable && (show("cloudError", "Save unavailable", "<p>Your previous progress could not be loaded. Retry or play a temporary session. Your existing save will stay untouched.</p>" + btn("retryLoad", "Retry", "RotateCcw", !0) + btn("temporary", "Play without saving", "Play")), $("close").hidden = !0, $("retryLoad").onclick = async () => {
      $("retryLoad").disabled = !0, $("temporary").disabled = !0, await bridge.load(), bridge.writable ? (syncProfile(), hide(), syncStatus(!0)) : ($("retryLoad").disabled = !1, $("temporary").disabled = !1, $("retryLoad").innerText = "Try again");
    }, $("temporary").onclick = () => {
      hide(), syncStatus(!1);
    }), requestAnimationFrame(function reportReady() {
      if (hostPaused) {
        bridge.whenActive().then(() => requestAnimationFrame(reportReady));
        return;
      }
      bridge.playable(), bridge.writable && save();
    });
  }
}
mount().catch(() => {
  window.ytgame?.health?.logError?.(), $("game").innerHTML = '<div class="startError">Could not start Rift Rush. Please reload the game.</div>';
});
