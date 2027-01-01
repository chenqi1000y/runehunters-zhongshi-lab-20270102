// ============ 中式传奇2 美术风格实验室 —— 数据层 ============
// 三职业（战士/法师/道士）× 每职业多把武器 × 每武器一套连段招式
// 所有数值都是「随时可调」的实验室参数，改这里即可实时生效

// 三职业（传奇2 经典三职业，中式武侠风）
export const CLASSES = {
  zhan: {
    nome: '战士', cor: 0xd0402f, corHi: 0xff6a3c,
    desc: '近战 · 高血 · 大开大合',
    hp: 160, speed: 6.0, def: 0.30,
    // 战士武器（每把一套连段）
    weapons: {
      dao: { nome: '屠龙刀', dmg: 1.25, len: 0.9, cor: 0xd8d0c0 },
      jian: { nome: '龙泉剑', dmg: 1.0, len: 1.1, cor: 0xc0d8e8 },
      gun: { nome: '虎头枪', dmg: 1.15, len: 1.6, cor: 0xc8c0a8 },
      fu: { nome: '开山斧', dmg: 1.5, len: 1.0, cor: 0xb0a090 },
    }
  },
  fa: {
    nome: '法师', cor: 0x3f5fd0, corHi: 0x6a8cff,
    desc: '远程 · 法系 · 范围输出',
    hp: 100, speed: 6.4, def: 0.10,
    weapons: {
      zhang: { nome: '降魔杖', dmg: 1.2, len: 1.4, cor: 0xd0c060 },
      dao2: { nome: '拂尘', dmg: 0.9, len: 1.0, cor: 0xe8e0d0 },
      jian2: { nome: '桃木剑', dmg: 1.1, len: 1.1, cor: 0xc8b080 },
    }
  },
  dao: {
    nome: '道士', cor: 0x3fa05f, corHi: 0x6ad08c,
    desc: '召唤 · 辅助 · 毒符',
    hp: 120, speed: 6.2, def: 0.18,
    weapons: {
      jian3: { nome: '灵符剑', dmg: 1.0, len: 1.1, cor: 0xd0e8c0 },
      fu2: { nome: '天师符', dmg: 0.85, len: 0.6, cor: 0xf0e0a0 },
      shan: { nome: '羽扇', dmg: 0.8, len: 0.8, cor: 0xe8f0f0 },
    }
  }
};

// 招式系统：每把武器一套连段（轻击 l1→l2→l3→l4 + 重击 h1）
// 参数：len 时长 / hit 命中帧 / dmg 伤害 / r 范围 / knock 击退 / lunge 前冲 / 特效类型
export const MOVESETS = {
  // 屠龙刀（战士·劈砍）
  dao: {
    l1: { nome:'横扫', len:0.38, hit:[0.10], dmg:14, r:2.8, knock:3, lunge:0.9, atk:'l2', fx:'slash' },
    l2: { nome:'斜劈', len:0.40, hit:[0.10], dmg:15, r:2.8, knock:3, lunge:0.9, atk:'l3', fx:'slash' },
    l3: { nome:'上撩', len:0.42, hit:[0.09,0.18], dmg:16, r:3.0, knock:2, lunge:1.0, atk:'l4', fx:'slash' },
    l4: { nome:'烈焰刀', len:0.62, hit:[0.24], dmg:38, r:3.6, knock:11, lunge:1.8, atk:'l1', heavy:1, fx:'fire' },
    h1: { nome:'裂地斩', len:0.66, hit:[0.26], dmg:32, r:3.2, knock:7, lunge:1.5, heavy:1, fx:'fire' },
  },
  // 龙泉剑（战士·灵动）
  jian: {
    l1: { nome:'点刺', len:0.34, hit:[0.09], dmg:11, r:2.4, knock:2, lunge:1.2, atk:'l2', fx:'thrust' },
    l2: { nome:'穿云', len:0.34, hit:[0.09], dmg:12, r:2.4, knock:2, lunge:1.2, atk:'l3', fx:'thrust' },
    l3: { nome:'连环刺', len:0.50, hit:[0.09,0.17,0.25], dmg:9, r:2.8, knock:2, lunge:1.0, atk:'l4', fx:'thrust' },
    l4: { nome:'剑气', len:0.56, hit:[0.22], dmg:30, r:4.5, knock:8, lunge:0.4, atk:'l1', heavy:1, fx:'bolt' },
    h1: { nome:'御剑诀', len:0.60, hit:[0.24], dmg:26, r:3.4, knock:6, lunge:1.0, heavy:1, fx:'bolt' },
  },
  // 虎头枪（战士·长柄）
  gun: {
    l1: { nome:'突刺', len:0.40, hit:[0.12], dmg:13, r:3.4, knock:3, lunge:1.6, atk:'l2', fx:'thrust' },
    l2: { nome:'横扫千军', len:0.46, hit:[0.14], dmg:14, r:3.8, knock:4, lunge:0.8, atk:'l3', fx:'slash' },
    l3: { nome:'挑枪', len:0.48, hit:[0.15], dmg:17, r:3.0, knock:6, lunge:0.6, atk:'l4', fx:'thrust' },
    l4: { nome:'龙枪破', len:0.66, hit:[0.26], dmg:40, r:4.0, knock:12, lunge:2.4, atk:'l1', heavy:1, fx:'fire' },
    h1: { nome:'回马枪', len:0.60, hit:[0.24], dmg:30, r:3.6, knock:9, lunge:2.0, heavy:1, fx:'thrust' },
  },
  // 开山斧（战士·重击）
  fu: {
    l1: { nome:'劈山', len:0.48, hit:[0.14], dmg:18, r:2.8, knock:4, lunge:0.8, atk:'l2', fx:'slash' },
    l2: { nome:'断岳', len:0.52, hit:[0.16], dmg:20, r:3.0, knock:5, lunge:0.9, atk:'l3', fx:'slash' },
    l3: { nome:'旋斧', len:0.56, hit:[0.12,0.26], dmg:16, r:3.4, knock:4, lunge:0.6, atk:'l4', fx:'slash' },
    l4: { nome:'开天辟地', len:0.78, hit:[0.30], dmg:50, r:3.8, knock:14, lunge:1.4, atk:'l1', heavy:1, fx:'fire' },
    h1: { nome:'地裂斧', len:0.72, hit:[0.28], dmg:40, r:3.4, knock:10, lunge:1.2, heavy:1, fx:'fire' },
  },
  // 降魔杖（法师·法系）
  zhang: {
    l1: { nome:'火球', len:0.40, hit:[0.16], dmg:16, r:6.0, knock:2, lunge:0, atk:'l2', fx:'bolt', ranged:1 },
    l2: { nome:'冰箭', len:0.40, hit:[0.16], dmg:15, r:6.0, knock:2, lunge:0, atk:'l3', fx:'bolt', ranged:1 },
    l3: { nome:'雷电术', len:0.50, hit:[0.20], dmg:20, r:6.5, knock:3, lunge:0, atk:'l4', fx:'bolt', ranged:1 },
    l4: { nome:'火墙', len:0.60, hit:[0.24], dmg:36, r:4.0, knock:6, lunge:0, atk:'l1', heavy:1, fx:'fire', aoe:1 },
    h1: { nome:'流星火雨', len:0.72, hit:[0.28], dmg:42, r:4.5, knock:8, lunge:0, heavy:1, fx:'fire', aoe:1 },
  },
  // 拂尘（法师·辅助）
  dao2: {
    l1: { nome:'拂风', len:0.36, hit:[0.12], dmg:10, r:2.6, knock:2, lunge:0.6, atk:'l2', fx:'slash' },
    l2: { nome:'缠丝', len:0.38, hit:[0.12], dmg:11, r:2.8, knock:2, lunge:0.6, atk:'l3', fx:'slash' },
    l3: { nome:'清风', len:0.44, hit:[0.14], dmg:14, r:3.0, knock:3, lunge:0.8, atk:'l4', fx:'slash' },
    l4: { nome:'乾坤拂', len:0.56, hit:[0.22], dmg:28, r:3.4, knock:9, lunge:1.0, atk:'l1', heavy:1, fx:'wind' },
    h1: { nome:'定身拂', len:0.58, hit:[0.24], dmg:24, r:3.0, knock:6, lunge:0.8, heavy:1, fx:'wind' },
  },
  // 桃木剑（法师·驱邪）
  jian2: {
    l1: { nome:'驱鬼', len:0.38, hit:[0.12], dmg:13, r:2.8, knock:2, lunge:1.0, atk:'l2', fx:'thrust' },
    l2: { nome:'镇邪', len:0.40, hit:[0.12], dmg:14, r:2.8, knock:2, lunge:1.0, atk:'l3', fx:'thrust' },
    l3: { nome:'桃符', len:0.46, hit:[0.14], dmg:17, r:3.0, knock:4, lunge:0.8, atk:'l4', fx:'bolt' },
    l4: { nome:'万邪不侵', len:0.60, hit:[0.24], dmg:34, r:3.6, knock:10, lunge:1.2, atk:'l1', heavy:1, fx:'bolt' },
    h1: { nome:'天雷', len:0.64, hit:[0.26], dmg:30, r:3.4, knock:8, lunge:1.0, heavy:1, fx:'bolt' },
  },
  // 灵符剑（道士·毒符）
  jian3: {
    l1: { nome:'符刺', len:0.36, hit:[0.11], dmg:12, r:2.6, knock:2, lunge:1.0, atk:'l2', fx:'thrust' },
    l2: { nome:'毒符', len:0.40, hit:[0.13], dmg:13, r:3.0, knock:2, lunge:0.8, atk:'l3', fx:'bolt', poison:1 },
    l3: { nome:'符爆', len:0.48, hit:[0.16], dmg:16, r:3.2, knock:4, lunge:0.8, atk:'l4', fx:'bolt' },
    l4: { nome:'万符归宗', len:0.60, hit:[0.24], dmg:32, r:4.0, knock:9, lunge:1.0, atk:'l1', heavy:1, fx:'bolt', aoe:1 },
    h1: { nome:'符剑合一', len:0.62, hit:[0.26], dmg:28, r:3.4, knock:7, lunge:1.2, heavy:1, fx:'thrust' },
  },
  // 天师符（道士·符咒）
  fu2: {
    l1: { nome:'火符', len:0.38, hit:[0.14], dmg:14, r:5.0, knock:2, lunge:0, atk:'l2', fx:'bolt', ranged:1 },
    l2: { nome:'冰符', len:0.38, hit:[0.14], dmg:13, r:5.0, knock:2, lunge:0, atk:'l3', fx:'bolt', ranged:1 },
    l3: { nome:'雷符', len:0.44, hit:[0.16], dmg:18, r:5.5, knock:3, lunge:0, atk:'l4', fx:'bolt', ranged:1 },
    l4: { nome:'灭世符', len:0.58, hit:[0.24], dmg:34, r:4.5, knock:7, lunge:0, atk:'l1', heavy:1, fx:'fire', aoe:1 },
    h1: { nome:'天师降魔', len:0.66, hit:[0.26], dmg:38, r:4.8, knock:9, lunge:0, heavy:1, fx:'bolt', aoe:1 },
  },
  // 羽扇（道士·辅助）
  shan: {
    l1: { nome:'扇风', len:0.34, hit:[0.11], dmg:9, r:2.8, knock:2, lunge:0.5, atk:'l2', fx:'wind' },
    l2: { nome:'回旋扇', len:0.40, hit:[0.13], dmg:11, r:3.0, knock:2, lunge:0.6, atk:'l3', fx:'wind' },
    l3: { nome:'罡风', len:0.44, hit:[0.14], dmg:13, r:3.4, knock:4, lunge:0.7, atk:'l4', fx:'wind' },
    l4: { nome:'乾坤扇', len:0.54, hit:[0.22], dmg:26, r:3.6, knock:8, lunge:1.0, atk:'l1', heavy:1, fx:'wind', aoe:1 },
    h1: { nome:'呼风', len:0.56, hit:[0.24], dmg:22, r:3.4, knock:6, lunge:0.8, heavy:1, fx:'wind' },
  },
};

// 怪物（中式风格替换）：野怪 → 中式妖怪
export const FOES = {
  yeshou: { nome:'野狼',   tall:1.0, hp:50,  r:0.5, speed:5.0, col:0x8a8a90, melee:1, gap:2.0 },
  yaojing:{ nome:'小妖',   tall:1.3, hp:70,  r:0.5, speed:4.6, col:0x5a9a3f, melee:1, gap:2.2 },
  jiangshi:{nome:'僵尸',   tall:1.5, hp:90,  r:0.55,speed:3.6, col:0x4a6a8a, melee:1, gap:2.0, stun:0.5 },
  hulijing:{nome:'狐妖',   tall:1.4, hp:75,  r:0.5, speed:5.6, col:0xd0803f, melee:1, gap:2.4 },
  gui:    { nome:'游魂',   tall:1.6, hp:60,  r:0.5, speed:4.0, col:0x8a6ad0, melee:0, gap:6.0 },
  shanren:{ nome:'山魈',   tall:2.2, hp:200, r:0.9, speed:3.0, col:0x6a5a4a, melee:1, gap:2.6, stun:0.8 },
  boss:   { nome:'赤月魔王', tall:3.0, hp:1200,r:1.4, speed:3.2, col:0xc03030, melee:1, gap:3.0, chefe:1 },
};

// 主角基础（可调）
export const HERO = {
  hp: 100, r: 0.45, speed: 6.6,
  dash: { len: 0.22, speed: 18, inv: 0.27, cd: 2 },
};

// 打击感参数（实验室实时可调，默认值 = 原版参考）
export const FEEL = {
  hitstop: 0.05,      // 顿帧时长（秒）
  shake: 0.35,        // 震屏幅度
  knockback: 2.2,     // 击退倍率
  dmgNum: true,       // 伤害飘字
  particles: true,    // 受击粒子
  hitFlash: true,     // 受击闪白
  slowmo: 1.0,        // 整体时间缩放
};

// 美术参数（实验室实时可调）
export const ART = {
  palette: 'zhongshi',  // 调色板：zhongshi 中式 / original 原版 / warm 暖 / cold 冷
  pixelSize: 480,       // 像素行数（越小越粗）
  dither: 0.30,         // 抖动强度
  saturation: 1.0,      // 饱和度
  night: 0.0,           // 昼夜（0 白天 - 1 黑夜）
  fog: 0.2,             // 雾强度
};
