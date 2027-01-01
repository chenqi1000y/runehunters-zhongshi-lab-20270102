// 程序化中式角色 + 武器建模（低模 + 顶点色/Toon 材质，独立实现）
import * as THREE from 'three';

const col = hex => new THREE.Color(hex);

// 主角：中式武侠人形（可换武器，武器挂在右手）
export function buildHero(classe) {
  const g = new THREE.Group();
  const mat = new THREE.MeshToonMaterial({ color: 0xffffff });

  // 躯干（长衫）
  const robe = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.7, 4, 8), mat);
  robe.position.y = 0.95;
  robe.castShadow = true;
  g.add(robe);

  // 头
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat);
  head.position.y = 1.72;
  head.castShadow = true;
  g.add(head);

  // 发髻（中式丸子头）
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshToonMaterial({ color: 0x1a1410 }));
  hair.position.y = 1.86;
  g.add(hair);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshToonMaterial({ color: 0x1a1410 }));
  bun.position.y = 2.02;
  g.add(bun);

  // 手臂
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.55, 4, 6), mat);
  armL.position.set(-0.42, 1.25, 0);
  armL.rotation.z = 0.25;
  armL.castShadow = true;
  g.add(armL);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.55, 4, 6), mat);
  armR.position.set(0.42, 1.25, 0);
  armR.rotation.z = -0.25;
  armR.castShadow = true;
  g.add(armR);

  // 腿
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.6, 4, 6), mat);
  legL.position.set(-0.2, 0.4, 0);
  legL.castShadow = true;
  g.add(legL);
  const legR = legL.clone();
  legR.position.x = 0.2;
  g.add(legR);

  // 武器挂点（右手）
  const weaponAnchor = new THREE.Group();
  weaponAnchor.position.set(0.55, 1.0, 0.15);
  weaponAnchor.rotation.z = -0.5;
  g.add(weaponAnchor);
  g.userData.weaponAnchor = weaponAnchor;

  g.userData.height = 1.85;
  return g;
}

// 武器模型：按类型生成不同形状
export function buildWeapon(kind) {
  const g = new THREE.Group();
  switch (kind) {
    case 'dao': { // 刀（单刃弯刀）
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.0, 0.025), new THREE.MeshToonMaterial({ color: 0xd8d8e0 }));
      blade.position.y = 0.5;
      g.add(blade);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), new THREE.MeshToonMaterial({ color: 0x8a6a30 }));
      g.add(guard);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), new THREE.MeshToonMaterial({ color: 0x5a3a1a }));
      handle.position.y = -0.2;
      g.add(handle);
      break;
    }
    case 'jian': case 'jian2': case 'jian3': { // 剑（双刃）
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.02), new THREE.MeshToonMaterial({ color: 0xc8d8e8 }));
      blade.position.y = 0.52;
      g.add(blade);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), new THREE.MeshToonMaterial({ color: 0x8a6a30 }));
      g.add(guard);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), new THREE.MeshToonMaterial({ color: 0x3a2a10 }));
      handle.position.y = -0.18;
      g.add(handle);
      break;
    }
    case 'gun': { // 枪（长柄 + 枪头）
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 6), new THREE.MeshToonMaterial({ color: 0x6a4a2a }));
      shaft.position.y = 0.3;
      g.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 6), new THREE.MeshToonMaterial({ color: 0xe0e0e8 }));
      tip.position.y = 1.2;
      g.add(tip);
      const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshToonMaterial({ color: 0xc03030 }));
      tassel.position.y = 1.0;
      g.add(tassel);
      break;
    }
    case 'fu': case 'fu2': { // 斧/符
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.06), new THREE.MeshToonMaterial({ color: 0xb0a090 }));
      head.position.y = 0.45;
      g.add(head);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), new THREE.MeshToonMaterial({ color: 0x5a3a1a }));
      handle.position.y = -0.1;
      g.add(handle);
      break;
    }
    case 'zhang': { // 法杖
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.3, 6), new THREE.MeshToonMaterial({ color: 0x6a4a2a }));
      shaft.position.y = 0.2;
      g.add(shaft);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshToonMaterial({ color: 0xff6a3c, emissive: 0xff6a3c, emissiveIntensity: 0.8 }));
      orb.position.y = 0.95;
      g.add(orb);
      break;
    }
    case 'shan': { // 羽扇
      const fan = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.02), new THREE.MeshToonMaterial({ color: 0xe8f0f0 }));
      fan.position.y = 0.2;
      fan.rotation.y = 0.3;
      g.add(fan);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), new THREE.MeshToonMaterial({ color: 0x8a6a30 }));
      handle.position.y = -0.15;
      g.add(handle);
      break;
    }
    default: { // 拂尘/桃木剑等默认
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.02), new THREE.MeshToonMaterial({ color: 0xd0c0a0 }));
      blade.position.y = 0.45;
      g.add(blade);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), new THREE.MeshToonMaterial({ color: 0x5a3a1a }));
      handle.position.y = -0.15;
      g.add(handle);
    }
  }
  return g;
}

// 中式怪物：按类型生成
export function buildMonster(kind) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshToonMaterial({ color: col(kind.col) });
  const darkMat = new THREE.MeshToonMaterial({ color: col(kind.col).multiplyScalar(0.6) });
  const t = kind.tall;

  switch (kind.k) {
    case 'yeshou': { // 狼（四足兽）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.6, 4, 8), bodyMat);
      body.position.y = t * 0.55;
      body.rotation.x = Math.PI / 2;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), darkMat);
      head.position.set(0, t * 0.8, t * 0.5);
      head.castShadow = true;
      g.add(head);
      break;
    }
    case 'yaojing': { // 小妖（绿皮人形）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), bodyMat);
      body.position.y = t * 0.55;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), darkMat);
      head.position.y = t * 0.92;
      head.castShadow = true;
      g.add(head);
      break;
    }
    case 'jiangshi': { // 僵尸（青面 + 官帽）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.55, 4, 8), bodyMat);
      body.position.y = t * 0.55;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), darkMat);
      head.position.y = t * 0.92;
      head.castShadow = true;
      g.add(head);
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 8), new THREE.MeshToonMaterial({ color: 0x1a1a20 }));
      hat.position.y = t * 1.05;
      g.add(hat);
      break;
    }
    case 'hulijing': { // 狐妖（人形 + 狐耳）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), bodyMat);
      body.position.y = t * 0.55;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), darkMat);
      head.position.y = t * 0.9;
      head.castShadow = true;
      g.add(head);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), new THREE.MeshToonMaterial({ color: 0xd0803f }));
      earL.position.set(-0.09, t * 1.03, 0);
      g.add(earL);
      const earR = earL.clone();
      earR.position.x = 0.09;
      g.add(earR);
      break;
    }
    case 'gui': { // 游魂（半透明）
      const orb = new THREE.Mesh(new THREE.SphereGeometry(t * 0.3, 12, 10), new THREE.MeshToonMaterial({ color: col(kind.col), transparent: true, opacity: 0.6 }));
      orb.position.y = t * 0.6;
      orb.castShadow = true;
      g.add(orb);
      break;
    }
    case 'shanren': { // 山魈（大块头）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 4, 10), bodyMat);
      body.position.y = t * 0.5;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), darkMat);
      head.position.y = t * 0.88;
      head.castShadow = true;
      g.add(head);
      break;
    }
    case 'boss': { // 赤月魔王（大型红魔）
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.0, 4, 12), bodyMat);
      body.position.y = t * 0.5;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), darkMat);
      head.position.y = t * 0.88;
      head.castShadow = true;
      g.add(head);
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 6), new THREE.MeshToonMaterial({ color: 0x2a2a30 }));
      hornL.position.set(-0.18, t * 1.0, 0);
      hornL.rotation.z = 0.3;
      g.add(hornL);
      const hornR = hornL.clone();
      hornR.position.x = 0.18;
      hornR.rotation.z = -0.3;
      g.add(hornR);
      break;
    }
    default: {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 8), bodyMat);
      body.position.y = t * 0.55;
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), darkMat);
      head.position.y = t * 0.9;
      head.castShadow = true;
      g.add(head);
    }
  }
  g.userData.height = t;
  return g;
}
