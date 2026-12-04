import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type GameVisualState = 'title' | 'playing' | 'paused' | 'gameover';
export type CameraPreset = 'broadcast' | 'action' | 'overhead';

export interface ArenaController {
  setRopeTarget: (posNormalized: number) => void; // -100 (Blue) to +100 (Red)
  triggerPullBurst: (team: 'blue' | 'red', strength: number) => void;
  setGameState: (state: GameVisualState, winner: 'blue' | 'red' | null) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  dispose: () => void;
}

// Reusable scratch math objects (zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Mowing stripe field pattern
  ctx.fillStyle = '#3f8f3d';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#4aa046';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle organic turf blades
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,55,20,0.09)';
    ctx.fillRect(x, y, 2, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = anisotropy;
  return tex;
}

function createDirtTexture(anisotropy: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9b7653';
  ctx.fillRect(0, 0, 256, 256);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const r = 1 + (i % 3);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(110, 78, 48, 0.25)' : 'rgba(205, 172, 132, 0.2)';
    ctx.fillRect(x, y, r, r);
    bCtx.fillStyle = i % 2 === 0 ? '#555555' : '#aaaaaa';
    bCtx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.anisotropy = anisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 2);
  return { map, bump };
}

function createRopeTexture(anisotropy: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c8a97e';
  ctx.fillRect(0, 0, 256, 128);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#777777';
  bCtx.fillRect(0, 0, 256, 128);

  // Diagonal braided hemp strands
  for (let x = -128; x < 384; x += 14) {
    ctx.strokeStyle = '#9c784c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 128);
    ctx.stroke();

    bCtx.strokeStyle = '#dddddd';
    bCtx.lineWidth = 5;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x + 90, 128);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(18, 2);
  map.anisotropy = anisotropy;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(18, 2);
  return { map, bump };
}

interface AthleteRig {
  root: THREE.Group;
  torsoPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  baseX: number;
  baseZ: number;
  team: 'blue' | 'red';
  index: number;
}

function buildAthlete(
  team: 'blue' | 'red',
  index: number,
  sharedShadowGeo: THREE.BufferGeometry,
  sharedShadowMat: THREE.Material
): AthleteRig {
  const root = new THREE.Group();
  const dir = team === 'blue' ? -1 : 1; // Blue on -X, Red on +X

  const jerseyColor = team === 'blue' ? 0x0284c7 : 0xe11d48;
  const stripeColor = team === 'blue' ? 0xe0f2fe : 0xffe4e6;
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29a, roughness: 0.72, metalness: 0.02 });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: jerseyColor, roughness: 0.65, metalness: 0.05 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.5, metalness: 0.05 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.1 });
  const hairColors = [0x291d16, 0x452414, 0x1e293b];
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColors[index % hairColors.length], roughness: 0.85 });

  // Ground contact shadow disc
  const shadow = new THREE.Mesh(sharedShadowGeo, sharedShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.028;
  root.add(shadow);

  // Legs + Cleat Shoes (pivoted at hip height 0.78)
  const makeLeg = (zOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(0, 0.76, zOffset);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 12), shortsMat);
    thigh.position.set(0, -0.18, 0);
    thigh.castShadow = true;
    legGroup.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 12), skinMat);
    shin.position.set(0, -0.45, 0);
    shin.castShadow = true;
    legGroup.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.17), shoeMat);
    shoe.position.set(-dir * 0.06, -0.68, 0);
    shoe.castShadow = true;
    legGroup.add(shoe);

    return legGroup;
  };

  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  root.add(leftLeg, rightLeg);

  // Torso pivot (leans backward away from center to pull!)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);
  root.add(torsoPivot);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.2, 14), shortsMat);
  pelvis.position.set(0, 0.06, 0);
  pelvis.castShadow = true;
  torsoPivot.add(pelvis);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.52, 16), jerseyMat);
  torso.position.set(0, 0.4, 0);
  torso.castShadow = true;
  torsoPivot.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.246, 0.23, 0.14, 16), stripeMat);
  chestStripe.position.set(0, 0.44, 0);
  torsoPivot.add(chestStripe);

  // Head + Cap/Hair + Eyes
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0);
  torsoPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Cap dome + visor facing center (toward -dir)
  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    index === 0 ? jerseyMat : hairMat
  );
  capDome.position.set(0, 0.03, 0);
  capDome.castShadow = true;
  headGroup.add(capDome);

  if (index === 0) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.26), stripeMat);
    visor.position.set(-dir * 0.16, 0.07, 0);
    headGroup.add(visor);
  }

  // Eyes facing toward center (-dir)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
  leftEye.position.set(-dir * 0.19, 0.01, -0.07);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeMat);
  rightEye.position.set(-dir * 0.19, 0.01, 0.07);
  headGroup.add(leftEye, rightEye);

  // Arms reaching forward & slightly down so fists grip directly around the rope (y=1.12)
  const makeArm = (zOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(0, 0.48, zOffset);
    armGroup.rotation.z = dir * 0.22;

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10), jerseyMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(-dir * 0.15, -0.02, 0);
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 6, 10), skinMat);
    forearm.rotation.z = Math.PI / 2;
    forearm.position.set(-dir * 0.34, -0.02, -zOffset * 0.45);
    forearm.castShadow = true;
    armGroup.add(forearm);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 10), skinMat);
    fist.position.set(-dir * 0.48, -0.02, -zOffset * 0.85);
    armGroup.add(fist);

    return armGroup;
  };

  const leftArm = makeArm(-0.24);
  const rightArm = makeArm(0.24);
  torsoPivot.add(leftArm, rightArm);

  // Position athlete along the team line (offset slightly left/right of rope so hands grip cleanly)
  const spacing = 1.15;
  const baseX = dir * (1.85 + index * spacing);
  const baseZ = index % 2 === 0 ? 0.24 : -0.24;
  root.position.set(baseX, 0, baseZ);

  return {
    root,
    torsoPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    baseX,
    baseZ,
    team,
    index,
  };
}

export function createTugArena(mountEl: HTMLElement): ArenaController {
  const isSoftwareGl = detectSoftwareGl();

  const width = Math.max(320, mountEl.clientWidth || window.innerWidth);
  const height = Math.max(240, mountEl.clientHeight || window.innerHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mountEl.innerHTML = '';
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);
  scene.fog = new THREE.Fog(0xdbeafe, 24, 92);

  // Studio / daylight PBR IBL
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
  camera.position.set(0, 5.2, 12.2);
  camera.lookAt(0, 1.0, 0);

  // Warm sunlight key + cool sky/ground fill + rim light
  const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3f6212, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.75);
  sunLight.position.set(10, 16, 11);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 42;
  sunLight.shadow.camera.left = -12;
  sunLight.shadow.camera.right = 12;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.55);
  rimLight.position.set(-10, 8, -12);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Extended Grass Field (no floating void!)
  const grassTex = createGrassTexture(maxAniso);
  disposables.push(grassTex);
  const grassGeo = new THREE.PlaneGeometry(140, 140);
  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
  });
  const grassMesh = new THREE.Mesh(grassGeo, grassMat);
  grassMesh.rotation.x = -Math.PI / 2;
  grassMesh.receiveShadow = true;
  scene.add(grassMesh);
  disposables.push(grassGeo, grassMat);

  // 2. Central Tug-of-War Dirt Pit (y = 0.02 to avoid Z-fighting)
  const dirtMaps = createDirtTexture(maxAniso);
  disposables.push(dirtMaps.map, dirtMaps.bump);
  const pitGeo = new THREE.PlaneGeometry(14.5, 4.4);
  const pitMat = new THREE.MeshStandardMaterial({
    map: dirtMaps.map,
    bumpMap: dirtMaps.bump,
    bumpScale: 0.04,
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
  });
  const pitMesh = new THREE.Mesh(pitGeo, pitMat);
  pitMesh.rotation.x = -Math.PI / 2;
  pitMesh.position.y = 0.02;
  pitMesh.receiveShadow = true;
  scene.add(pitMesh);
  disposables.push(pitGeo, pitMat);

  // 3. Crisp Chalk Lines (Center, Blue Win Line, Red Win Line)
  const makeChalkLine = (x: number, color: number, widthX = 0.14) => {
    const geo = new THREE.PlaneGeometry(widthX, 4.8);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const line = new THREE.Mesh(geo, mat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.038, 0);
    scene.add(line);
    disposables.push(geo, mat);
  };
  makeChalkLine(0, 0xffffff, 0.16);
  makeChalkLine(-2.9, 0x38bdf8, 0.12);
  makeChalkLine(2.9, 0xfb7185, 0.12);

  // 4. Composite Boundary Fence & Spectator Bleachers & Referee Stand
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85, metalness: 0.04 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.88, metalness: 0.04 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });
  disposables.push(woodMat, darkWoodMat, metalMat);

  // Wooden field perimeter fence along back & flanks
  const fenceGroup = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.18, 1.15, 0.18);
  const railGeo = new THREE.BoxGeometry(3.2, 0.1, 0.08);
  disposables.push(postGeo, railGeo);
  for (let x = -18; x <= 18; x += 3) {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(x, 0.575, -8.5);
    post.castShadow = true;
    fenceGroup.add(post);
    if (x < 18) {
      const topRail = new THREE.Mesh(railGeo, woodMat);
      topRail.position.set(x + 1.5, 0.92, -8.5);
      const midRail = new THREE.Mesh(railGeo, woodMat);
      midRail.position.set(x + 1.5, 0.52, -8.5);
      fenceGroup.add(topRail, midRail);
    }
  }
  scene.add(fenceGroup);

  // Composite Bleachers (3-tier wooden seats on metal frames)
  const bleacherGroup = new THREE.Group();
  bleacherGroup.position.set(0, 0, -6.3);
  for (let tier = 0; tier < 3; tier++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 0.62), woodMat);
    plank.position.set(0, 0.42 + tier * 0.45, -tier * 0.65);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bleacherGroup.add(plank);
  }
  for (const bx of [-4.6, 0, 4.6]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 2.1), metalMat);
    frame.position.set(bx, 0.7, -0.65);
    bleacherGroup.add(frame);
  }
  scene.add(bleacherGroup);

  // Referee Stand & Whistle Judge at (0, 0, -3.3)
  const refGroup = new THREE.Group();
  refGroup.position.set(0, 0, -3.3);
  const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.9), darkWoodMat);
  podiumBase.position.y = 0.225;
  podiumBase.castShadow = true;
  const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.96), woodMat);
  podiumTrim.position.y = 0.48;
  const refShirtMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
  const refSkinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29a, roughness: 0.7 });
  const refPantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const refLegs = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.18), refPantsMat);
  refLegs.position.y = 0.66;
  const refBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.56, 12), refShirtMat);
  refBody.position.y = 1.08;
  refBody.castShadow = true;
  const refHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), refSkinMat);
  refHead.position.y = 1.54;
  const refCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), refPantsMat);
  refCap.position.y = 1.57;
  const refArmLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.26, 4, 8), refSkinMat);
  refArmLeft.rotation.z = 0.45;
  refArmLeft.position.set(-0.24, 1.15, 0);
  const refArmRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 4, 8), refSkinMat);
  refArmRight.rotation.z = -0.85;
  refArmRight.position.set(0.26, 1.24, 0.08);
  const refFlag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.03), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 }));
  refFlag.position.set(0.45, 1.38, 0.12);
  refGroup.add(podiumBase, podiumTrim, refLegs, refBody, refHead, refCap, refArmLeft, refArmRight, refFlag);
  scene.add(refGroup);

  // Team Flag Poles (Blue at -6.2, Red at +6.2)
  const flags: THREE.Mesh[] = [];
  const makeBannerPole = (x: number, color: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, -2.5);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 10), metalMat);
    pole.position.y = 1.6;
    pole.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }));
    finial.position.y = 3.25;
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.68, 6, 1),
      new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.65 })
    );
    banner.position.set(x < 0 ? 0.6 : -0.6, 2.75, 0);
    flags.push(banner);
    g.add(pole, finial, banner);
    scene.add(g);
  };
  makeBannerPole(-6.2, 0x0284c7);
  makeBannerPole(6.2, 0xe11d48);

  // 5. Instanced Perimeter Trees (28 multi-tiered pine trees around the outdoor field)
  const treeCount = 28;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.26, 1.8, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
  const crownGeo = new THREE.ConeGeometry(1.38, 2.5, 9);
  const crownTopGeo = new THREE.ConeGeometry(0.98, 2.2, 9);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  const crownsTop = new THREE.InstancedMesh(crownTopGeo, crownMat, treeCount);
  trunks.castShadow = !isSoftwareGl;
  crowns.castShadow = !isSoftwareGl;
  crownsTop.castShadow = !isSoftwareGl;
  disposables.push(trunkGeo, trunkMat, crownGeo, crownTopGeo, crownMat);

  const treeColor = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 1.45 - Math.PI * 1.22; // Arc behind and along sides
    const radius = 14 + (i % 4) * 3.8;
    const tx = Math.cos(angle) * radius * 1.35;
    const tz = Math.sin(angle) * radius - 3.0;
    const s = 0.85 + (i % 5) * 0.12;

    _scale.set(s, s, s);
    _quat.identity();
    _vecA.set(tx, 0.9 * s, tz);
    _mat4.compose(_vecA, _quat, _scale);
    trunks.setMatrixAt(i, _mat4);

    _vecA.set(tx, 2.35 * s, tz);
    _mat4.compose(_vecA, _quat, _scale);
    crowns.setMatrixAt(i, _mat4);

    _vecA.set(tx, 3.65 * s, tz);
    _mat4.compose(_vecA, _quat, _scale);
    crownsTop.setMatrixAt(i, _mat4);

    treeColor.setHSL(0.32 + (i % 3) * 0.02, 0.55, 0.28 + (i % 4) * 0.04);
    crowns.setColorAt(i, treeColor);
    treeColor.offsetHSL(0, 0, 0.05);
    crownsTop.setColorAt(i, treeColor);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  crownsTop.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  if (crownsTop.instanceColor) crownsTop.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  crownsTop.computeBoundingSphere();
  scene.add(trunks, crowns, crownsTop);

  // 6. Braided Hemp Rope + Center Crimson Flag
  const ropeMaps = createRopeTexture(maxAniso);
  disposables.push(ropeMaps.map, ropeMaps.bump);
  const ropeGroup = new THREE.Group();
  const ropeGeo = new THREE.CylinderGeometry(0.055, 0.055, 11.4, 14, 1);
  ropeGeo.rotateZ(Math.PI / 2);
  const ropeMat = new THREE.MeshStandardMaterial({
    map: ropeMaps.map,
    bumpMap: ropeMaps.bump,
    bumpScale: 0.03,
    color: 0xffffff,
    roughness: 0.88,
  });
  const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
  ropeMesh.position.y = 1.12;
  ropeMesh.castShadow = true;
  ropeGroup.add(ropeMesh);
  disposables.push(ropeGeo, ropeMat);

  // Center Crimson Flag Marker
  const centerFlagGeo = new THREE.BoxGeometry(0.09, 0.42, 0.22);
  const centerFlagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const centerFlag = new THREE.Mesh(centerFlagGeo, centerFlagMat);
  centerFlag.position.set(0, 0.92, 0);
  centerFlag.castShadow = true;
  ropeGroup.add(centerFlag);
  disposables.push(centerFlagGeo, centerFlagMat);
  scene.add(ropeGroup);

  // 7. 3v3 Composite 3D Athletes
  const shadowGeo = new THREE.CircleGeometry(0.46, 16);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  disposables.push(shadowGeo, shadowMat);

  const athletes: AthleteRig[] = [];
  for (let i = 0; i < 3; i++) {
    const blue = buildAthlete('blue', i, shadowGeo, shadowMat);
    const red = buildAthlete('red', i, shadowGeo, shadowMat);
    ropeGroup.add(blue.root, red.root);
    athletes.push(blue, red);
  }

  // 8. Pooled Dust Particles (InstancedMesh, zero GC)
  const dustCount = 28;
  const dustGeo = new THREE.DodecahedronGeometry(0.09, 0);
  const dustMat = new THREE.MeshStandardMaterial({ color: 0xd6b892, roughness: 0.95 });
  const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
  dustMesh.frustumCulled = false;
  scene.add(dustMesh);
  disposables.push(dustGeo, dustMat);

  const dustState = Array.from({ length: dustCount }, () => ({
    x: 0,
    y: -10,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
  }));
  let dustCursor = 0;

  // Simulation state
  let targetRopeNorm = 0;
  let currentRopeNorm = 0;
  let gameState: GameVisualState = 'title';
  let matchWinner: 'blue' | 'red' | null = null;
  let cameraPreset: CameraPreset = 'broadcast';
  let bluePullEnergy = 0;
  let redPullEnergy = 0;
  let cameraTrauma = 0;
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const spawnDust = (team: 'blue' | 'red', count: number) => {
    const dir = team === 'blue' ? -1 : 1;
    const ropeShift = (currentRopeNorm / 100) * 2.9;
    for (let i = 0; i < count; i++) {
      const p = dustState[dustCursor];
      dustCursor = (dustCursor + 1) % dustCount;
      p.x = ropeShift + dir * (1.8 + (i % 3) * 1.1) + (Math.random() - 0.5) * 0.5;
      p.y = 0.08 + Math.random() * 0.12;
      p.z = (Math.random() - 0.5) * 0.9;
      p.vx = -dir * (1.2 + Math.random() * 1.5);
      p.vy = 1.4 + Math.random() * 1.6;
      p.vz = (Math.random() - 0.5) * 1.2;
      p.life = 0.65 + Math.random() * 0.25;
    }
  };

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(320, mountEl.clientWidth || window.innerWidth);
    const h = Math.max(240, mountEl.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepAndRender(now: number) {
    if (disposed) return;
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (gameState !== 'paused') {
      elapsed += dt;
    }

    // Rope position damping
    currentRopeNorm = THREE.MathUtils.damp(currentRopeNorm, targetRopeNorm, 7.5, dt);
    const worldShiftX = (currentRopeNorm / 100) * 2.9;
    ropeGroup.position.x = worldShiftX;

    // Decay pull burst energies & camera shake
    bluePullEnergy = Math.max(0, bluePullEnergy - dt * 1.9);
    redPullEnergy = Math.max(0, redPullEnergy - dt * 1.9);
    cameraTrauma = Math.max(0, cameraTrauma - dt * 2.4);

    // Subtle banner wind wave
    flags.forEach((f, idx) => {
      f.rotation.y = Math.sin(elapsed * 2.6 + idx * 1.4) * 0.18;
    });

    // Animate athletes
    for (const a of athletes) {
      const dir = a.team === 'blue' ? -1 : 1;
      const energy = a.team === 'blue' ? bluePullEnergy : redPullEnergy;
      const phase = elapsed * (energy > 0.1 ? 10 : 3.2) + a.index * 0.9;

      if (gameState === 'gameover' && matchWinner) {
        if (a.team === matchWinner) {
          // Victory jump!
          a.root.position.y = Math.abs(Math.sin(elapsed * 6.5 + a.index)) * 0.45;
          a.torsoPivot.rotation.z = 0;
          a.leftArm.rotation.z = dir * 1.1;
          a.rightArm.rotation.z = dir * 1.1;
        } else {
          // Defeated sit/slump
          a.root.position.y = 0;
          a.torsoPivot.rotation.z = -dir * 0.48;
          a.leftArm.rotation.z = 0;
          a.rightArm.rotation.z = 0;
        }
      } else {
        a.root.position.y = 0;
        // Lean away from center (positive Z rotation leans Blue left? Wait: +X is right. Rotating around Z by +theta tilts +Y toward -X!)
        // So Blue (dir = -1) leans backward toward -X => positive rotation.z!
        // Red (dir = +1) leans backward toward +X => negative rotation.z!
        const leanMag = gameState === 'title' ? 0.12 : 0.24 + energy * 0.28 + Math.sin(phase) * 0.06;
        a.torsoPivot.rotation.z = -dir * leanMag;
        a.leftLeg.rotation.z = -dir * (0.22 + Math.sin(phase) * 0.14);
        a.rightLeg.rotation.z = dir * (0.22 - Math.sin(phase) * 0.14);
        a.leftArm.rotation.z = Math.sin(phase * 1.2) * 0.08;
        a.rightArm.rotation.z = -Math.sin(phase * 1.2) * 0.08;
      }
    }

    // Update dust particles
    for (let i = 0; i < dustCount; i++) {
      const p = dustState[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 5.8 * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.02, p.y + p.vy * dt);
        p.z += p.vz * dt;
        const s = Math.max(0.01, p.life * 1.6);
        _vecA.set(p.x, p.y, p.z);
        _scale.set(s, s, s);
      } else {
        _vecA.set(0, -10, 0);
        _scale.set(0.001, 0.001, 0.001);
      }
      _quat.identity();
      _mat4.compose(_vecA, _quat, _scale);
      dustMesh.setMatrixAt(i, _mat4);
    }
    dustMesh.instanceMatrix.needsUpdate = true;

    // Camera choreography
    if (gameState === 'title') {
      const orbitAngle = elapsed * 0.22;
      _vecA.set(Math.sin(orbitAngle) * 11.5, 4.8, Math.cos(orbitAngle) * 11.5);
      _vecB.set(0, 1.0, 0);
    } else if (cameraPreset === 'action') {
      _vecA.set(worldShiftX * 0.75 + 2.8, 3.1, 8.6);
      _vecB.set(worldShiftX * 0.85, 1.05, 0);
    } else if (cameraPreset === 'overhead') {
      _vecA.set(worldShiftX * 0.5, 11.5, 5.2);
      _vecB.set(worldShiftX * 0.65, 0.6, 0);
    } else {
      // Broadcast view
      _vecA.set(worldShiftX * 0.45, 4.6, 11.4);
      _vecB.set(worldShiftX * 0.6, 1.0, 0);
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _vecA.x, 4.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _vecA.y, 4.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _vecA.z, 4.5, dt);

    // Subtle decaying trauma shake
    const shake = cameraTrauma * cameraTrauma * 0.14;
    if (shake > 0.001) {
      _euler.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0);
      _vecB.x += (Math.random() - 0.5) * shake * 1.8;
    }
    camera.lookAt(_vecB);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(() => stepAndRender(performance.now()));
    } else {
      frameId = requestAnimationFrame(stepAndRender);
    }
  }

  frameId = requestAnimationFrame(stepAndRender);

  return {
    setRopeTarget(posNormalized: number) {
      targetRopeNorm = THREE.MathUtils.clamp(posNormalized, -100, 100);
    },
    triggerPullBurst(team: 'blue' | 'red', strength: number) {
      if (team === 'blue') bluePullEnergy = Math.min(1.4, bluePullEnergy + 0.9);
      else redPullEnergy = Math.min(1.4, redPullEnergy + 0.9);
      cameraTrauma = Math.min(1.0, 0.35 + strength * 0.015);
      spawnDust(team, 10);
    },
    setGameState(state: GameVisualState, winner: 'blue' | 'red' | null) {
      gameState = state;
      matchWinner = winner;
    },
    setCameraPreset(preset: CameraPreset) {
      cameraPreset = preset;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
