// 中式传奇2 美术风格实验室 —— 主入口
// 三职业 × 换武器连段 × 实时可调打击感/美术参数
import * as THREE from 'three';
import { Pixelizer } from './pixelizer.js';
import { CLASSES, MOVESETS, FOES, HERO, FEEL, ART } from './data.js';
import { buildHero, buildWeapon, buildMonster } from './models.js';

const GRID = 40;              // 战斗场 40×40
const WORLD = GRID;

const app = document.getElementById('app');
const hud = document.getElementById('hud');
const panel = document.getElementById('panel');

// ---- 渲染器 ----
const renderer = new THREE.WebGLRenderer({ antialias: false, depth: false, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NoToneMapping;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1820);
scene.fog = new THREE.Fog(0x1a1820, 14, 40);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 20, 16);

// ---- 光照 ----
const sun = new THREE.DirectionalLight(0xffe8c4, 2.4);
sun.position.set(16, 28, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = sun.shadow.camera.bottom = -WORLD / 2;
sun.shadow.camera.right = sun.shadow.camera.top = WORLD / 2;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 80;
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xd6e2ff, 0x5a4a3a, 1.4));

// ---- 地面 ----
function buildGround() {
  const geo = new THREE.PlaneGeometry(WORLD, WORLD, GRID, GRID);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.MeshToonMaterial({ color: 0x3a3428 });
  const mesh = new THREE.Mesh(geo, m);
  mesh.receiveShadow = true;
  return mesh;
}
scene.add(buildGround());

// 边界墙
function buildWalls() {
  const g = new THREE.Group();
  const m = new THREE.MeshToonMaterial({ color: 0x4a4038 });
  const hw = WORLD / 2;
  const mk = (w, x, z, ry) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, 0.6), m); q.position.set(x, 0.7, z); q.rotation.y = ry; q.castShadow = true; q.receiveShadow = true; return q; };
  g.add(mk(WORLD + 1, 0, -hw - 0.3, 0));
  g.add(mk(WORLD + 1, 0, hw + 0.3, 0));
  g.add(mk(WORLD + 1, -hw - 0.3, 0, Math.PI / 2));
  g.add(mk(WORLD + 1, hw + 0.3, 0, Math.PI / 2));
  return g;
}
scene.add(buildWalls());

// ---- 状态 ----
const keys = {};
let currentClass = 'zhan';
let currentWeapon = 'dao';
const player = { x: 0, z: 0, ang: 0, hp: HERO.hp, maxHp: HERO.hp, st: 'free', t: 0, combo: 0, comboT: 0, inv: 0, cdDash: 0, mesh: null, weapon: null, weaponKind: '' };
const monsters = [];
const particles = [];
const dmgNums = [];
let shake = 0, hitstop = 0;

// ---- 主角 ----
function buildPlayer() {
  if (player.mesh) scene.remove(player.mesh);
  player.mesh = buildHero(CLASSES[currentClass]);
  player.mesh.position.set(player.x, 0, player.z);
  player.mesh.castShadow = true;
  scene.add(player.mesh);
  equipWeapon(currentWeapon);
}

function equipWeapon(kind) {
  currentWeapon = kind;
  if (player.weapon) player.mesh.userData.weaponAnchor.remove(player.weapon);
  player.weapon = buildWeapon(kind);
  player.mesh.userData.weaponAnchor.add(player.weapon);
  player.weaponKind = kind;
  player.atk = 'l1';
  player.combo = 0;
  const w = CLASSES[currentClass].weapons[kind];
  player.dmgMul = w.dmg;
}

buildPlayer();

// ---- 怪物生成 ----
function spawnMonster(kind, x, z) {
  const def = { ...FOES[kind], k: kind };
  const mesh = buildMonster(def);
  mesh.position.set(x, 0, z);
  scene.add(mesh);
  const m = { kind, def, mesh, x, z, hp: def.hp, maxHp: def.hp, st: 'idle', t: 0, cd: 1 + Math.random(), flash: 0, kx: 0, kz: 0, ang: Math.random() * Math.PI * 2 };
  monsters.push(m);
  return m;
}

const spawnList = [
  ['yeshou', 4, 3], ['yaojing', -4, 4], ['jiangshi', 3, -5], ['hulijing', -5, -3],
  ['gui', 7, -4], ['shanren', -7, 4], ['yeshou', 6, 6], ['boss', 0, -8],
];
for (const [k, x, z] of spawnList) spawnMonster(k, x, z);

// ---- 输入 ----
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  // 数字键 1-9 切武器，Q/W/E 切职业
  if (e.code === 'KeyQ') { currentClass = 'zhan'; buildPlayer(); }
  if (e.code === 'KeyW') { currentClass = 'fa'; buildPlayer(); }
  if (e.code === 'KeyE') { currentClass = 'dao'; buildPlayer(); }
  const weaponList = Object.keys(CLASSES[currentClass].weapons);
  for (let i = 0; i < weaponList.length; i++) {
    if (e.code === 'Digit' + (i + 1)) equipWeapon(weaponList[i]);
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('mousedown', e => { if (e.button === 0) tryAttack(); if (e.button === 2) tryHeavy(); });
window.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => { if (e.code === 'Space') tryDash(); if (e.code === 'KeyF') tryAttack(); });

// ---- 战斗 ----
const moveset = () => MOVESETS[currentWeapon] || MOVESETS.dao;

function tryAttack() {
  if (player.st !== 'free') return;
  const mv = moveset()[player.atk] || moveset().l1;
  player.st = 'atk'; player.t = 0; player.cur = mv; player.curHit = 0; player.curName = player.atk;
  player.atk = mv.atk || 'l1';
}

function tryHeavy() {
  if (player.st !== 'free') return;
  const mv = moveset().h1;
  player.st = 'atk'; player.t = 0; player.cur = mv; player.curHit = 0; player.curName = 'h1';
}

function tryDash() {
  if (player.cdDash > 0 || player.st !== 'free') return;
  player.dashT = HERO.dash.len;
  player.dashVx = Math.sin(player.ang) * HERO.dash.speed;
  player.dashVz = Math.cos(player.ang) * HERO.dash.speed;
  player.inv = HERO.dash.inv;
  player.cdDash = HERO.dash.cd;
}

function hitMonster(m, dmg, knock, lunge) {
  m.hp -= dmg;
  m.flash = 0.12;
  const dx = m.x - player.x, dz = m.z - player.z;
  const d = Math.max(0.01, Math.hypot(dx, dz));
  const k = knock * FEEL.knockback;
  m.kx += (dx / d) * k;
  m.kz += (dz / d) * k;
  if (FEEL.dmgNum) dmgNums.push({ x: m.x, y: m.def.tall + 1.2, z: m.z, v: Math.round(dmg), t: 0 });
  if (FEEL.particles) spawnHitParticles(m.x, m.def.tall * 0.5, m.z, m.def.col);
  shake = FEEL.shake;
  hitstop = FEEL.hitstop;
  if (m.hp <= 0) { m.st = 'dead'; m.t = 0; player.combo++; player.comboT = 2.0; }
}

function spawnHitParticles(x, y, z, colHex) {
  const c = new THREE.Color(colHex);
  const mat = new THREE.MeshToonMaterial({ color: c });
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat);
    p.position.set(x, y, z);
    const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 5;
    p.userData = { vx: Math.sin(a) * sp, vy: 2 + Math.random() * 5, vz: Math.cos(a) * sp, t: 0, life: 0.5 + Math.random() * 0.4 };
    scene.add(p);
    particles.push(p);
  }
}

// ---- 更新 ----
const DT = 1 / 60;
let last = performance.now();

function update(dt) {
  if (hitstop > 0) { hitstop -= dt; return; }
  dt *= FEEL.slowmo;

  // 移动
  let mx = 0, mz = 0;
  if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
  if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
  if (mx || mz) {
    const l = Math.hypot(mx, mz); mx /= l; mz /= l;
    player.ang = Math.atan2(mx, mz);
    player.x += mx * HERO.speed * dt;
    player.z += mz * HERO.speed * dt;
  }
  if (player.dashT > 0) { player.dashT -= dt; player.x += player.dashVx * dt; player.z += player.dashVz * dt; }
  if (player.inv > 0) player.inv -= dt;
  if (player.cdDash > 0) player.cdDash -= dt;

  const lim = WORLD / 2 - 1;
  player.x = THREE.MathUtils.clamp(player.x, -lim, lim);
  player.z = THREE.MathUtils.clamp(player.z, -lim, lim);
  player.mesh.position.set(player.x, 0, player.z);
  player.mesh.rotation.y = player.ang;

  if (player.comboT > 0) { player.comboT -= dt; if (player.comboT <= 0) player.combo = 0; }

  // 攻击
  if (player.st === 'atk') {
    player.t += dt;
    const mv = player.cur;
    const hits = mv.hit || [0];
    for (let hi = 0; hi < hits.length; hi++) {
      if (player.curHit <= hi && player.t >= hits[hi]) {
        for (const m of monsters) {
          if (m.st === 'dead') continue;
          const dx = m.x - player.x, dz = m.z - player.z;
          const d = Math.hypot(dx, dz);
          const range = mv.ranged ? mv.r : mv.r + m.def.r;
          if (d < range) {
            const fa = Math.atan2(dx, dz);
            const diff = Math.abs(Math.atan2(Math.sin(fa - player.ang), Math.cos(fa - player.ang)));
            if (mv.ranged || diff < 1.5 || d < m.def.r + 0.8) {
              const dmg = mv.dmg * player.dmgMul * (mv.aoe ? 1 : 1) * (Math.random() * 0.14 + 0.93);
              hitMonster(m, dmg, mv.knock || 2, mv.lunge || 0.5);
            }
          }
        }
        player.curHit++;
      }
    }
    // 挥动武器动画
    if (player.weapon) {
      const prog = player.t / mv.len;
      player.weapon.rotation.x = -Math.sin(prog * Math.PI) * 1.6;
    }
    if (player.t >= mv.len) { player.st = 'free'; player.t = 0; if (player.weapon) player.weapon.rotation.x = 0; }
  }

  // 怪物
  for (const m of monsters) {
    if (m.st === 'dead') {
      m.t += dt;
      if (m.t < 0.6) { m.mesh.scale.y = Math.max(0.01, 1 - m.t / 0.6); }
      else m.mesh.visible = false;
      continue;
    }
    m.x += m.kx * dt; m.z += m.kz * dt;
    m.kx *= Math.pow(0.001, dt); m.kz *= Math.pow(0.001, dt);
    const dx = player.x - m.x, dz = player.z - m.z;
    const d = Math.hypot(dx, dz);
    if (d > m.def.gap && d < 28) {
      const s = m.def.speed;
      m.x += (dx / d) * s * dt; m.z += (dz / d) * s * dt;
      m.ang = Math.atan2(dx, dz);
    }
    m.x = THREE.MathUtils.clamp(m.x, -lim, lim);
    m.z = THREE.MathUtils.clamp(m.z, -lim, lim);
    m.mesh.position.set(m.x, 0, m.z);
    m.mesh.rotation.y = m.ang;
    if (m.flash > 0) m.flash -= dt;
    m.mesh.traverse(o => { if (o.material && o.material.emissive) o.material.emissive.setScalar(m.flash > 0 ? 0.9 : 0); });

    if (m.cd > 0) m.cd -= dt;
    if (d < m.def.gap && m.cd <= 0) {
      m.cd = 1.0 + Math.random();
      if (player.inv <= 0) {
        const dmg = Math.max(1, Math.round(m.def.hp * 0.02 + 6));
        player.hp = Math.max(0, player.hp - dmg);
        player.inv = 0.3;
        shake = 0.5;
        if (FEEL.dmgNum) dmgNums.push({ x: player.x, y: 2.0, z: player.z, v: dmg, t: 0, player: true });
        if (player.hp <= 0) { player.hp = player.maxHp; player.x = player.z = 0; }
      }
    }
  }

  // 粒子
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.userData.t += dt;
    p.position.x += p.userData.vx * dt;
    p.position.y += p.userData.vy * dt;
    p.position.z += p.userData.vz * dt;
    p.userData.vy -= 15 * dt;
    if (p.userData.t > p.userData.life) { scene.remove(p); particles.splice(i, 1); }
  }
  for (let i = dmgNums.length - 1; i >= 0; i--) {
    const n = dmgNums[i]; n.t += dt; n.y += 1.8 * dt;
    if (n.t > 0.8) dmgNums.splice(i, 1);
  }
  if (shake > 0) shake = Math.max(0, shake - dt * 3);
}

// ---- 渲染 ----
function render() {
  if (shake > 0) {
    camera.position.x = (Math.random() - 0.5) * shake * 0.6;
    camera.position.z = 16 + (Math.random() - 0.5) * shake * 0.4;
  } else {
    camera.position.x = player.x * 0.35;
    camera.position.z = 16;
  }
  camera.position.y = 20;
  camera.lookAt(player.x * 0.35, 0, player.z * 0.35);
  sun.position.set(player.x + 16, 28, player.z + 10);
  sun.target.position.set(player.x, 0, player.z);
  sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
  px.render(renderer, scene, camera, ART.pixelSize);
}

// ---- HUD ----
function drawHud() {
  const hp = Math.max(0, player.hp);
  const bar = '█'.repeat(Math.max(0, Math.round(hp / player.maxHp * 20))) + '░'.repeat(Math.max(0, 20 - Math.round(hp / player.maxHp * 20)));
  const cl = CLASSES[currentClass];
  const wn = cl.weapons[currentWeapon].nome;
  const mv = moveset()[player.atk] || moveset().l1;
  const alive = monsters.filter(m => m.st !== 'dead').length;
  const weaponKeys = Object.keys(cl.weapons).map((k, i) => `${i + 1}=${cl.weapons[k].nome}`).join(' ');
  hud.innerHTML =
    `<div style="position:fixed;left:12px;top:12px;font:12px/1.6 monospace;color:#e8dcc0;text-shadow:0 1px 2px #000">
      <b style="color:#${cl.corHi.toString(16)}">${cl.nome}</b> · ${cl.desc}<br>
      HP [${bar}] ${hp}/${player.maxHp}<br>
      武器: <b>${wn}</b> (${weaponKeys})<br>
      连击 x${player.combo} · 当前招: ${player.st==='atk'?(mv.nome||player.curName):'待机'}<br>
      存活怪物 ${alive}/${monsters.length}<br><br>
      <b>操作</b>: WASD移动 · 左键/F连击 · 右键重击 · 空格闪避<br>
      Q战士 / W法师 / E道士 · 数字键换武器
    </div>`;
}

// ---- 参数面板 ----
function buildPanel() {
  const feel = [
    ['hitstop', '顿帧', 0, 0.2, 0.005, FEEL],
    ['shake', '震屏', 0, 1.0, 0.01, FEEL],
    ['knockback', '击退', 0, 6, 0.1, FEEL],
    ['slowmo', '时间缩放', 0.2, 2, 0.05, FEEL],
  ];
  const art = [
    ['pixelSize', '像素行数', 120, 720, 10, ART],
    ['dither', '抖动', 0, 0.6, 0.01, ART],
    ['saturation', '饱和度', 0, 1.5, 0.05, ART],
    ['night', '昼夜', 0, 1, 0.05, ART],
    ['fog', '雾', 0, 1, 0.05, ART],
  ];
  const slider = (label, min, max, step, target, key) => `
    <div class="row"><span>${label}</span>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${target[key]}"
      oninput="window.__set('${key}', parseFloat(this.value))">
    <b class="val" id="v-${key}">${target[key]}</b></div>`;
  const toggle = (label, target, key) => `
    <div class="row"><span>${label}</span>
    <input type="checkbox" ${target[key]?'checked':''} onchange="window.__set('${key}', this.checked)"></div>`;

  const palette = `
    <div class="row"><span>调色板</span>
    <select onchange="window.__setPalette(this.value)">
      <option value="zhongshi" ${ART.palette==='zhongshi'?'selected':''}>中式</option>
      <option value="original" ${ART.palette==='original'?'selected':''}>原版</option>
    </select></div>`;

  panel.innerHTML = `
    <div class="sec"><b>🎨 美术</b>${palette}${art.map(s=>slider(...s)).join('')}</div>
    <div class="sec"><b>⚔️ 打击感</b>${feel.map(s=>slider(...s)).join('')}${toggle('飘字',FEEL,'dmgNum')}${toggle('粒子',FEEL,'particles')}${toggle('受击闪白',FEEL,'hitFlash')}</div>`;
}

window.__set = (key, v) => {
  if (key in FEEL) FEEL[key] = v;
  if (key in ART) { ART[key] = v; if (key === 'pixelSize') {} if (key === 'saturation') px.setParam('uSat', v); if (key === 'night') px.setParam('uNight', v); if (key === 'fog') px.setParam('uFog', v); if (key === 'dither') px.setParam('uGrade', v); }
  const el = document.getElementById('v-' + key);
  if (el) el.textContent = (typeof v === 'number') ? (Math.round(v * 100) / 100) : v;
};
window.__setPalette = name => { ART.palette = name; px.setPalette(name); };

const px = new Pixelizer(renderer);
buildPanel();

// ---- 循环 ----
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  drawHud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.__LAB = { player, monsters, equipWeapon, buildPlayer, get class_(){return currentClass;}, get weapon(){return currentWeapon;}, FEEL, ART, px };

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
