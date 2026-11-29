import * as THREE from './vendor/three.module.js';

/**
 * A self-contained gallery builder. No DOM attachment, animation loop, input,
 * remote resources or application state: the controller owns those concerns.
 * Local +Z is the front of a plaque; the camera looks along local -Z.
 */
export function buildGallery(items) {
  if (!Array.isArray(items) || items.length < 9) {
    throw new Error('buildGallery expects the five original works and four educational models.');
  }
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe7ddc9);
  scene.fog = new THREE.Fog(0xe7ddc9, 32, 65);
  const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.08, 80);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, 1.68, 5);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.touchAction = 'none';

  const interactables = [];
  const obstacles = [];
  const animatedObjects = [];
  const bounds = { minX: -8.05, maxX: 8.05, minZ: -19.95, maxZ: 6.15 };
  const materials = {
    stone: new THREE.MeshStandardMaterial({ color: 0xe7decc, roughness: 0.88 }),
    pale: new THREE.MeshStandardMaterial({ color: 0xf5edde, roughness: 0.82 }),
    green: new THREE.MeshStandardMaterial({ color: 0x173d34, roughness: 0.81 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x573c28, roughness: 0.7 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x35241b, roughness: 0.63 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc59a53, metalness: 0.72, roughness: 0.3 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xc6a061, metalness: 0.74, roughness: 0.32 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb76c44, metalness: 0.76, roughness: 0.36 }),
    ivory: new THREE.MeshStandardMaterial({ color: 0xf3e9d6, metalness: 0.06, roughness: 0.25 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x211b16, roughness: 0.9 }),
    dates: new THREE.MeshStandardMaterial({ color: 0x623422, roughness: 0.57 }),
    bean: new THREE.MeshStandardMaterial({ color: 0x603c26, roughness: 0.81 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffdfaa }),
  };
  const loader = new THREE.TextureLoader();
  const textures = new Map();

  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const result = new THREE.Mesh(geometry, material);
    result.position.set(x, y, z);
    parent.add(result);
    return result;
  }
  function box(parent, w, h, d, material, x = 0, y = 0, z = 0) {
    return mesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
  }
  function cylinder(parent, top, bottom, height, material, x = 0, y = 0, z = 0, segments = 32) {
    return mesh(parent, new THREE.CylinderGeometry(top, bottom, height, segments), material, x, y, z);
  }
  function sphere(parent, r, material, x = 0, y = 0, z = 0) {
    return mesh(parent, new THREE.SphereGeometry(r, 20, 12), material, x, y, z);
  }
  function ring(parent, radius, tube, material, x = 0, y = 0, z = 0) {
    const m = mesh(parent, new THREE.TorusGeometry(radius, tube, 8, 48), material, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function lathe(parent, points, material) {
    return mesh(parent, new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 48), material);
  }
  function tube(parent, points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return mesh(parent, new THREE.TubeGeometry(curve, 36, radius, 10, false), material);
  }
  function clickable(object, item) {
    object.traverse(child => { child.userData.item = item; });
    interactables.push(object);
    return object;
  }
  function canvasTexture(draw, width = 1024, height = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  function fitText(ctx, text, width, fontSize, weight = '600') {
    let size = fontSize;
    do { ctx.font = `${weight} ${size}px "Noto Naskh Arabic", Tahoma, sans-serif`; size -= 1; }
    while (ctx.measureText(text).width > width && size > 19);
  }
  function label(title, sub, width = 2.25, height = 0.43) {
    const texture = canvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#183d34'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c8a366'; ctx.lineWidth = 5; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.textAlign = 'center'; ctx.direction = 'rtl';
      ctx.fillStyle = '#f5ead8'; fitText(ctx, title, w - 80, 62); ctx.fillText(title, w / 2, 110);
      ctx.fillStyle = '#d4b47d'; fitText(ctx, sub, w - 72, 35, '400'); ctx.fillText(sub, w / 2, 175);
    }, 1024, 224);
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  }
  function wallGroup(x, z, yaw) {
    const group = new THREE.Group();
    group.position.set(x, 0, z); group.rotation.y = yaw; scene.add(group);
    return group;
  }
  function archShape(width, spring, radius) {
    const s = new THREE.Shape();
    s.moveTo(-width / 2, 0); s.lineTo(width / 2, 0); s.lineTo(width / 2, spring);
    s.absarc(0, spring, radius, 0, Math.PI, false); s.lineTo(-width / 2, 0);
    return s;
  }
  function niche(x, z, yaw, width = 3.5) {
    const group = wallGroup(x, z, yaw);
    const spring = Math.min(2.5, 5.2 - width / 2);
    const shape = archShape(width, spring, width / 2);
    mesh(group, new THREE.ShapeGeometry(shape, 32), materials.green, 0, 0.3, 0);
    const outline = new THREE.Shape();
    const r = width / 2 + 0.11;
    outline.moveTo(-r, 0); outline.lineTo(r, 0); outline.lineTo(r, spring);
    outline.absarc(0, spring, r, 0, Math.PI, false); outline.lineTo(-r, 0);
    const hole = new THREE.Path();
    hole.moveTo(-width / 2, 0.12); hole.lineTo(-width / 2, spring);
    hole.absarc(0, spring, width / 2, Math.PI, 0, true);
    hole.lineTo(width / 2, 0.12); hole.closePath(); outline.holes.push(hole);
    mesh(group, new THREE.ExtrudeGeometry(outline, { depth: 0.08, bevelEnabled: false, curveSegments: 28 }), materials.gold, 0, 0.3, 0.015);
    return group;
  }

  // Stone shell. Every component is within x [-9,9], z [-21,7].
  const floorTexture = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#d9cbb4'; ctx.fillRect(0, 0, w, h);
    const unit = w / 4;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#e6dac6' : '#dfd1bb';
      ctx.fillRect(col * unit + 2, row * unit + 2, unit - 4, unit - 4);
      ctx.strokeStyle = '#c6b696'; ctx.lineWidth = 1;
      ctx.strokeRect(col * unit + 10, row * unit + 10, unit - 20, unit - 20);
    }
  }, 1024, 1024);
  floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
  floorTexture.repeat.set(3, 4.6);
  const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.9 });
  box(scene, 18, 0.2, 28, floorMaterial, 0, -0.1, -7);
  box(scene, 0.3, 5.8, 28, materials.stone, -8.85, 2.9, -7);
  box(scene, 0.3, 5.8, 28, materials.stone, 8.85, 2.9, -7);
  box(scene, 17.4, 5.8, 0.3, materials.stone, 0, 2.9, -20.85);
  // The near wall leaves a real central entry opening.
  for (const x of [-6, 6]) box(scene, 5.4, 5.8, 0.3, materials.stone, x, 2.9, 6.85);
  box(scene, 6.6, 1.0, 0.3, materials.stone, 0, 5.3, 6.85);
  box(scene, 17.4, 0.18, 27.4, materials.pale, 0, 5.71, -7);
  for (const x of [-8.64, 8.64]) {
    box(scene, 0.11, 0.33, 27.3, materials.wood, x, 0.165, -7);
    box(scene, 0.09, 0.08, 27.3, materials.gold, x, 0.36, -7);
    box(scene, 0.19, 0.28, 27.3, materials.wood, x, 5.35, -7);
  }
  box(scene, 17.2, 0.32, 0.12, materials.wood, 0, 0.16, -20.64);
  box(scene, 17.2, 0.24, 0.13, materials.wood, 0, 5.35, -20.62);
  // Wall-side pilasters rather than obstructions in the open walking area.
  for (const x of [-8.47, 8.47]) for (const z of x < 0 ? [5, -3.4, -11.1, -18.5] : [5, -3.4, -9, -18.5]) {
    box(scene, 0.4, 5.2, 0.44, materials.pale, x, 2.6, z);
    box(scene, 0.52, 0.15, 0.59, materials.wood, x, 0.15, z);
    box(scene, 0.52, 0.16, 0.59, materials.gold, x, 5.12, z);
  }
  for (const z of [4, -3, -10, -17]) {
    box(scene, 16.7, 0.19, 0.24, materials.wood, 0, 5.4, z);
    box(scene, 16.1, 0.035, 0.055, materials.gold, 0, 5.29, z);
  }
  for (const x of [-5.1, 5.1]) box(scene, 0.17, 0.18, 26, materials.wood, x, 5.45, -7);
  // A restrained runner reveals more than 85% of the tiled floor.
  const rugTexture = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#243f35'; ctx.fillRect(0, 0, w, h);
    const colors = ['#b48a51', '#efe1c5', '#7b3529'];
    for (let b = 0; b < 5; b++) {
      ctx.strokeStyle = colors[b % 3]; ctx.lineWidth = b === 0 ? 12 : 6;
      ctx.strokeRect(18 + b * 13, 18 + b * 13, w - 36 - b * 26, h - 36 - b * 26);
    }
    for (let y = 160; y < h - 130; y += 145) {
      ctx.save(); ctx.translate(w / 2, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ae8752'; ctx.fillRect(-57, -57, 114, 114);
      ctx.fillStyle = '#743c2e'; ctx.fillRect(-36, -36, 72, 72);
      ctx.fillStyle = '#e4d6b9'; ctx.fillRect(-13, -13, 26, 26); ctx.restore();
    }
  }, 512, 1536);
  const rug = mesh(scene, new THREE.PlaneGeometry(3.5, 13.5), new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 1 }), 0, 0.009, -6.3);
  rug.rotation.x = -Math.PI / 2;
  for (const x of [-7.8, 7.8]) box(scene, 0.022, 0.006, 25.5, materials.gold, x, 0.005, -7);

  // Warm lighting with only six point lights, and no shadow render passes.
  scene.add(new THREE.HemisphereLight(0xfff0d7, 0x766c53, 2.05));
  scene.add(new THREE.AmbientLight(0xffe5bd, 0.65));
  const daylight = new THREE.DirectionalLight(0xffecd2, 2.1);
  daylight.position.set(0, 5.3, 4); scene.add(daylight);
  for (const z of [1.5, -8, -17]) for (const x of [-4.4, 4.4]) {
    const light = new THREE.PointLight(0xffd5a1, 38, 12.5, 2);
    light.position.set(x, 4.75, z); scene.add(light);
    const pendant = new THREE.Group(); pendant.position.set(x, 0, z); scene.add(pendant);
    cylinder(pendant, 0.025, 0.025, 0.45, materials.wood, 0, 5.15);
    cylinder(pendant, 0.24, 0.35, 0.22, materials.brass, 0, 4.88, 0, 12);
    cylinder(pendant, 0.27, 0.27, 0.05, materials.glow, 0, 4.75, 0, 24);
    ring(pendant, 0.36, 0.025, materials.gold, 0, 4.7);
  }

  const originalRatios = [1800 / 1200, 759 / 753, 621 / 883, 1070 / 725, 1470 / 537];
  const wallArt = [
    { path: 'assets/gallery-new-1.webp', ratio: 1024 / 683, title: 'تحميص البن التقليدي' },
    { path: 'assets/gallery-new-2.webp', ratio: 1280 / 853, title: 'مراسم القهوة' },
    { path: 'assets/gallery-new-3.webp', ratio: 2560 / 1920, title: 'تحميص الحبوب في المقلاة' },
    { path: 'assets/gallery-new-4.webp', ratio: 1920 / 1239, title: 'الجَبَنة وصينية القهوة' },
    { path: 'assets/gallery-new-5.webp', ratio: 3060 / 4080, title: 'فنجان القهوة السودانية' },
  ];
  function getPhoto(path) {
    if (!textures.has(path)) {
      const texture = loader.load(path);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      textures.set(path, texture);
    }
    return textures.get(path);
  }
  function artwork(index, x, z, yaw, maxW = 3.2, maxH = 2.4, decorative = false, art = null) {
    const ratio = art?.ratio || originalRatios[index];
    const photoPath = art?.path || `assets/coffee-item-${index + 1}.webp`;
    const h = Math.min(maxH, maxW / ratio);
    const w = h * ratio;
    const group = wallGroup(x, z, yaw);
    const y = decorative ? 2.85 : 2.9;
    box(group, w + 0.3, h + 0.3, 0.13, materials.wood, 0, y, 0);
    box(group, w + 0.22, h + 0.22, 0.1, materials.gold, 0, y, 0.075);
    box(group, w + 0.1, h + 0.1, 0.045, materials.pale, 0, y, 0.135);
    mesh(group, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: getPhoto(photoPath) }), 0, y, 0.161);
    const plaque = label(art?.title || items[index].title, decorative ? 'لوحة جدارية جديدة' : items[index].type, Math.min(3.2, Math.max(w, 2.0)), decorative ? 0.32 : 0.43);
    plaque.position.set(0, y - h / 2 - 0.41, 0.18); group.add(plaque);
    // Light-shaped trim is emissive geometry, not another point light.
    box(group, w + 0.14, 0.025, 0.08, materials.glow, 0, y + h / 2 + 0.2, 0.14);
    clickable(group, items[index]);
    return group;
  }

  // Five original photographic / interpretive works, fully uncropped.
  artwork(0, -8.6, 2, Math.PI / 2, 3.25, 2.3);
  artwork(1, -8.6, -6, Math.PI / 2, 3.1, 2.65);
  artwork(2, -8.6, -13.7, Math.PI / 2, 3.0, 2.95);
  artwork(3, 8.6, -12.1, -Math.PI / 2, 3.6, 2.5);
  niche(0, -20.59, 0, 6.2);
  artwork(4, 0, -20.43, 0, 5.7, 2.3);
  // Six former repeat displays are replaced by five unique wall paintings;
  // one redundant frame is intentionally removed to keep every wall image unique.
  artwork(5, -8.6, -1.8, Math.PI / 2, 2.15, 1.48, true, wallArt[0]);
  artwork(6, -8.6, -9.5, Math.PI / 2, 2.0, 1.4, true, wallArt[1]);
  artwork(7, -5.75, -20.59, 0, 2.0, 1.9, true, wallArt[2]);
  artwork(8, 5.75, -20.59, 0, 1.8, 2.15, true, wallArt[3]);
  artwork(5, -6.1, 6.63, Math.PI, 2.5, 1.7, true, wallArt[4]);
  // Architectural bays for the educational models at the right-hand perimeter.
  niche(8.6, 2, -Math.PI / 2, 3.3);
  niche(8.6, -5.5, -Math.PI / 2, 3.5);
  for (let index = 5; index < 9; index++) items[index].type = 'نموذج تعليمي ثلاثي الأبعاد';

  // Model cards are separate from the photographic/AI-image wall cards.
  const modelCards = new Map([1, 3].map(index => [index, {
    ...items[index],
    type: 'نموذج تعليمي ثلاثي الأبعاد',
    context: 'تكوين معاصر مصمم لهذه القاعة',
    image: '',
    desc: index === 1 ? 'دلّة كبيرة مبسّطة لإيضاح الجسم والفوهة والمقبض. هذا نموذج تعليمي وليس نسخة ممسوحة لقطعة أثرية؛ تبقى الصورة الأصلية وبطاقتها المستقلة على الجدار.' : 'تكوين تعليمي للفناجين والتمر وصينية التقديم، صُمّم برمجيًا لهذه القاعة. اللوحة المجاورة مشهد مولّد مستقل عنه وله بطاقة توثيق مختلفة.',
    source: 'مجسم تعليمي أُنشئ برمجيًا لهذا المتحف، وليس صورة أصلية أو مسحًا لقطعة أثرية.',
    rights: 'نموذج عرض تعليمي ضمن المشروع؛ الصورة المرفقة رندر للمجسم نفسه.',
    human: 'تصميم الشكل وتكبيره وتنسيق قاعدة العرض والبطاقة.',
    note: 'المقاسات والأشكال تفسيرية، ولا تُنسب إلى منطقة أو صانع أو حقبة.',
  }]));
  const modelCard = index => modelCards.get(index) || items[index];

  function pedestal(itemIndex, x, z, width = 2.1, depth = 2.1, height = 0.82) {
    const group = new THREE.Group(); group.position.set(x, 0, z); scene.add(group);
    box(group, width + 0.12, 0.12, depth + 0.12, materials.wood, 0, 0.06);
    box(group, width, height - 0.2, depth, materials.green, 0, (height - 0.2) / 2 + 0.12);
    box(group, width + 0.1, 0.07, depth + 0.1, materials.gold, 0, height - 0.075);
    box(group, width + 0.15, 0.07, depth + 0.15, materials.pale, 0, height - 0.005);
    const face = new THREE.Group();
    face.rotation.y = Math.atan2(-x, -7 - z);
    group.add(face);
    const plaque = label(modelCard(itemIndex).title, modelCard(itemIndex).type, Math.min(width - 0.16, 2.1), 0.37);
    // Place the plaque on a radial stand above the front edge; it faces the aisle.
    const radius = Math.min(width, depth) / 2 + 0.13;
    plaque.position.set(0, 0.42, radius); face.add(plaque);
    clickable(group, modelCard(itemIndex));
    obstacles.push({ x, z, halfX: width / 2 + 0.18, halfZ: depth / 2 + 0.18 });
    return { group, y: height + 0.03 };
  }
  function placeModel(group, index, x, z, width, depth, yaw = 0) {
    const ped = pedestal(index, x, z, width, depth);
    group.position.set(x, ped.y, z); group.rotation.y = yaw;
    scene.add(group); clickable(group, modelCard(index));
    return group;
  }
  function fitModel(group, maxHeight, maxWidth) {
    group.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(group, true);
    const size = b.getSize(new THREE.Vector3());
    const scale = Math.min(maxHeight / size.y, maxWidth / Math.max(size.x, size.z));
    group.scale.setScalar(scale);
    // Builders use a grounded origin; normalize small modelling offsets.
    group.children.forEach(child => { child.position.y -= b.min.y; });
    return group;
  }
  function makeDallah() {
    const g = new THREE.Group();
    lathe(g, [[0, 0], [0.29, 0], [0.4, 0.12], [0.47, 0.42], [0.43, 0.66], [0.28, 0.88], [0.23, 1.04], [0, 1.04]], materials.brass);
    ring(g, 0.35, 0.018, materials.gold, 0, 0.13);
    ring(g, 0.44, 0.017, materials.gold, 0, 0.58);
    cylinder(g, 0.25, 0.23, 0.13, materials.brass, 0, 1.04);
    lathe(g, [[0.25, 1.105], [0.22, 1.18], [0.16, 1.3], [0.07, 1.37], [0, 1.39]], materials.brass);
    sphere(g, 0.068, materials.gold, 0, 1.42);
    const finial = mesh(g, new THREE.ConeGeometry(0.05, 0.15, 20), materials.gold, 0, 1.53);
    finial.rotation.z = 0;
    tube(g, [[0.36, 0.44, 0], [0.56, 0.63, 0], [0.77, 0.96, 0], [0.94, 1.12, 0], [1.08, 1.12, 0]], 0.083, materials.brass);
    const opening = cylinder(g, 0.10, 0.075, 0.1, materials.brass, 1.08, 1.12);
    opening.rotation.z = -Math.PI / 2;
    const mouth = mesh(g, new THREE.CircleGeometry(0.071, 20), materials.dark, 1.137, 1.12, 0);
    mouth.rotation.y = Math.PI / 2;
    tube(g, [[-0.23, 1.04, 0], [-0.55, 1.16, 0], [-0.74, 0.9, 0], [-0.67, 0.5, 0], [-0.4, 0.37, 0]], 0.055, materials.brass);
    return fitModel(g, 1.6, 2.1);
  }
  function makeCup(radius = 0.2, height = 0.38) {
    const g = new THREE.Group();
    lathe(g, [[0, 0], [radius * 0.62, 0], [radius * 0.76, height * 0.15], [radius, height], [radius * 0.87, height], [radius * 0.65, height * 0.22], [0, height * 0.19]], materials.ivory);
    ring(g, radius * 0.97, 0.016, materials.gold, 0, height * 0.98);
    ring(g, radius * 0.78, 0.012, materials.gold, 0, height * 0.3);
    mesh(g, new THREE.CircleGeometry(radius * 0.71, 28), new THREE.MeshStandardMaterial({ color: 0x8e6835, roughness: 0.35 }), 0, height * 0.48).rotation.x = -Math.PI / 2;
    return g;
  }
  function makeHospitality() {
    const g = new THREE.Group();
    cylinder(g, 0.81, 0.72, 0.08, materials.brass, 0, 0.06).scale.z = 0.75;
    ring(g, 0.76, 0.03, materials.gold, 0, 0.1).scale.y = 0.75;
    const bowl = lathe(g, [[0, 0.11], [0.29, 0.11], [0.4, 0.23], [0.42, 0.32], [0.38, 0.32], [0.31, 0.19], [0, 0.18]], materials.copper);
    bowl.position.x = -0.25;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const d = sphere(g, 0.105, materials.dates, -0.25 + Math.cos(a) * 0.23, 0.3 + (i > 5 ? 0.065 : 0), Math.sin(a) * 0.23);
      d.scale.set(1.2, 0.67, 0.72); d.rotation.y = a;
    }
    for (const z of [-0.25, 0.25]) {
      const cup = makeCup(0.17, 0.4); cup.position.set(0.46, 0.11, z); g.add(cup);
    }
    return fitModel(g, 0.62, 1.8);
  }
  function makeMortar() {
    const g = new THREE.Group();
    lathe(g, [[0, 0], [0.38, 0], [0.45, 0.12], [0.4, 0.3], [0.47, 0.56], [0.61, 0.95], [0.64, 1.08], [0.52, 1.08], [0.45, 0.84], [0.28, 0.4], [0, 0.35]], materials.darkWood);
    ring(g, 0.445, 0.034, materials.brass, 0, 0.16);
    ring(g, 0.552, 0.03, materials.brass, 0, 0.84);
    ring(g, 0.635, 0.025, materials.wood, 0, 1.065);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const stud = sphere(g, 0.018, materials.gold, Math.cos(a) * 0.559, 0.84, Math.sin(a) * 0.559);
      stud.scale.y = 1.2;
    }
    const pestle = new THREE.Group(); pestle.position.set(0.16, 0.65, 0); pestle.rotation.z = -0.36;
    cylinder(pestle, 0.083, 0.14, 1.24, materials.wood, 0, 0.6);
    sphere(pestle, 0.15, materials.darkWood, 0, 0.06).scale.y = 1.3;
    sphere(pestle, 0.107, materials.wood, 0, 1.24);
    ring(pestle, 0.09, 0.019, materials.brass, 0, 1.06); g.add(pestle);
    return fitModel(g, 1.75, 1.45);
  }
  function makePan() {
    const g = new THREE.Group();
    // The presentation support raises the shallow pan to a readable eye-level angle.
    cylinder(g, 0.15, 0.3, 0.36, materials.darkWood, -0.16, 0.18);
    const pan = new THREE.Group(); pan.position.set(-0.16, 0.38, 0); pan.rotation.z = -0.19; g.add(pan);
    lathe(pan, [[0, 0], [0.48, 0], [0.61, 0.06], [0.65, 0.21], [0.6, 0.23], [0.55, 0.08], [0, 0.07]], materials.copper);
    ring(pan, 0.635, 0.025, materials.brass, 0, 0.22);
    cylinder(pan, 0.075, 0.075, 0.77, materials.copper, 0.96, 0.13).rotation.z = Math.PI / 2;
    cylinder(pan, 0.10, 0.115, 0.34, materials.darkWood, 1.42, 0.13).rotation.z = Math.PI / 2;
    for (let i = 0; i < 32; i++) {
      const a = i * 2.39996; const r = 0.45 * Math.sqrt((i + 0.5) / 32);
      const bean = sphere(pan, 0.055, materials.bean, Math.cos(a) * r, 0.13, Math.sin(a) * r);
      bean.scale.set(1.35, 0.66, 0.88); bean.rotation.y = a;
    }
    return fitModel(g, 1.15, 1.85);
  }
  function makeCupSet() {
    const g = new THREE.Group();
    cylinder(g, 0.2, 0.37, 0.23, materials.brass, 0, 0.115);
    cylinder(g, 0.9, 0.84, 0.075, materials.brass, 0, 0.275).scale.z = 0.78;
    const rim = ring(g, 0.87, 0.029, materials.gold, 0, 0.31); rim.scale.y = 0.78;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      const cup = makeCup(0.2, 0.43);
      cup.position.set(Math.cos(angle) * 0.53, 0.315, Math.sin(angle) * 0.42); g.add(cup);
    }
    const centerCup = makeCup(0.2, 0.43); centerCup.position.y = 0.315; g.add(centerCup);
    for (const side of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 24, Math.PI), materials.gold);
      h.position.set(side * 0.9, 0.36, 0); h.rotation.y = Math.PI / 2; g.add(h);
    }
    return fitModel(g, 0.95, 1.9);
  }
  function makeIncenseBurner() {
    const g = new THREE.Group();
    box(g, 0.82, 0.14, 0.82, materials.brass, 0, 0.07);
    box(g, 0.7, 0.06, 0.7, materials.gold, 0, 0.17);
    const waist = cylinder(g, 0.26, 0.43, 0.7, materials.brass, 0, 0.54, 0, 4); waist.rotation.y = Math.PI / 4;
    const bowl = cylinder(g, 0.67, 0.36, 0.49, materials.brass, 0, 1.12, 0, 4); bowl.rotation.y = Math.PI / 4;
    box(g, 0.7, 0.028, 0.7, materials.dark, 0, 1.371);
    for (const x of [-0.475, 0.475]) box(g, 0.044, 0.08, 0.99, materials.gold, x, 1.38, 0);
    for (const z of [-0.475, 0.475]) box(g, 0.99, 0.08, 0.044, materials.gold, 0, 1.38, z);
    for (const x of [-0.46, 0.46]) for (const z of [-0.46, 0.46]) {
      cylinder(g, 0.037, 0.065, 0.19, materials.brass, x, 1.47, z, 12);
      sphere(g, 0.04, materials.gold, x, 1.575, z);
    }
    // Stylized metalwork, explicitly contemporary interpretation, not a scan.
    for (const z of [-0.253, 0.253]) for (let j = -1; j <= 1; j++) {
      const ornament = box(g, 0.077, 0.077, 0.015, materials.gold, j * 0.13, 0.72, z);
      ornament.rotation.z = Math.PI / 4;
    }
    for (let i = 0; i < 7; i++) {
      const coal = sphere(g, 0.085, materials.dark, Math.cos(i * 2.4) * 0.19, 1.41, Math.sin(i * 2.4) * 0.19);
      coal.scale.y = 0.5;
    }
    return fitModel(g, 1.6, 1.3);
  }

  const dallah = placeModel(makeDallah(), 1, -5.6, -6, 2.35, 2.15, -0.25);
  dallah.userData.educationalRepresentation = true;
  const hospitality = placeModel(makeHospitality(), 3, 5.6, -12.1, 2.2, 2.0, 0.3);
  hospitality.userData.educationalRepresentation = true;
  const educationalModels = [
    { index: 1, object: dallah },
    { index: 3, object: hospitality },
    { index: 5, object: placeModel(makeMortar(), 5, -4.4, -17.6, 2.05, 2.05, -0.35) },
    { index: 6, object: placeModel(makePan(), 6, 4.4, -17.6, 2.45, 2.2, Math.PI / 2) },
    { index: 7, object: placeModel(makeCupSet(), 7, 5.65, -5.5, 2.35, 2.1, 0.1) },
    { index: 8, object: placeModel(makeIncenseBurner(), 8, 5.65, 2, 2.05, 2.05, Math.PI / 8) },
  ];
  for (const { index, object } of educationalModels) {
    object.userData.educationalRepresentation = true;
    modelCard(index).imageKind = 'model-thumbnail';
  }
  const burnerSign = label(items[8].title, items[8].type, 2.8, 0.43);
  burnerSign.position.set(8.48, 2.65, 2); burnerSign.rotation.y = -Math.PI / 2;
  scene.add(burnerSign); clickable(burnerSign, items[8]);
  const cupSign = label(items[7].title, items[7].type, 2.8, 0.43);
  cupSign.position.set(8.48, 2.65, -5.5); cupSign.rotation.y = -Math.PI / 2;
  scene.add(cupSign); clickable(cupSign, items[7]);
  const welcome = label('القهوة العربية · ذاكرة الضيافة', 'من الحبة إلى المجلس · رحلة في الأدوات والمعنى', 5.9, 0.76);
  welcome.position.set(0, 4.8, -20.31); scene.add(welcome);

  // Four honest model thumbnails, one reusable 500px offscreen renderer.
  // No photography or canvas approximation is substituted for these models.
  let thumbnailRenderer;
  const thumbnailJobs = [];
  try {
    thumbnailRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    thumbnailRenderer.setPixelRatio(1);
    thumbnailRenderer.setSize(500, 500, false);
    thumbnailRenderer.outputColorSpace = THREE.SRGBColorSpace;
    thumbnailRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    thumbnailRenderer.toneMappingExposure = 1.15;
  } catch (error) {
    console.warn('Model thumbnail WebGL context unavailable; exposing actual thumbnail scenes.', error);
  }
  for (const { index, object } of educationalModels) {
    const thumbScene = new THREE.Scene(); thumbScene.background = new THREE.Color(0xeee5d3);
    const clone = object.clone(true); clone.position.set(0, 0, 0); clone.rotation.y = 0;
    thumbScene.add(clone); clone.updateMatrixWorld(true);
    const modelBox = new THREE.Box3().setFromObject(clone, true);
    const center = modelBox.getCenter(new THREE.Vector3());
    const radius = modelBox.getBoundingSphere(new THREE.Sphere()).radius;
    const extent = radius * 1.32;
    const thumbCamera = new THREE.OrthographicCamera(-extent, extent, extent, -extent, 0.01, 30);
    thumbCamera.position.copy(center).add(new THREE.Vector3(3.2, 2.3, 4.5).normalize().multiplyScalar(radius * 5));
    thumbCamera.lookAt(center);
    thumbScene.add(new THREE.HemisphereLight(0xfff4e1, 0x7c694e, 2.4));
    const key = new THREE.DirectionalLight(0xffe7c3, 3.3); key.position.set(-3, 5, 4); thumbScene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 1.3); fill.position.set(3, 2, -3); thumbScene.add(fill);
    try {
      if (!thumbnailRenderer) throw new Error('Secondary renderer unavailable');
      thumbnailRenderer.render(thumbScene, thumbCamera);
      modelCard(index).image = thumbnailRenderer.domElement.toDataURL('image/png');
      modelCard(index).imageAlt = `${items[index].title} — صورة مباشرة للنموذج التعليمي ثلاثي الأبعاد`;
    } catch (error) {
      // Never fall back to the incorrectly named image6–9 screenshot assets.
      modelCard(index).image = '';
      thumbnailJobs.push({ item: modelCard(index), scene: thumbScene, camera: thumbCamera });
      console.warn(`Thumbnail deferred for item ${index}`, error);
    }
  }
  if (thumbnailRenderer) {
    thumbnailRenderer.dispose();
    thumbnailRenderer.forceContextLoss();
  }
  scene.userData.thumbnailJobs = thumbnailJobs;
  scene.userData.hallDimensions = { width: 18, depth: 28, height: 5.8 };
  scene.userData.thumbnailSize = 500;
  scene.userData.educationalModels = educationalModels.map(({ index, object }) => ({ itemIndex: index, object }));

  function stop(name, sub, hint, x, z, itemIndex, targetX, targetZ) {
    return { name, sub, hint, x, z, yaw: Math.atan2(x - targetX, z - targetZ), itemIndex };
  }
  const stops = [
    stop('المدخل والتمهيد', 'أهلاً في ذاكرة الضيافة', 'قاعة مفتوحة؛ تجوّل أو اختر محطة، وانقر على اللوحات والنماذج.', 0, 5, null, 0, -12),
    stop(items[0].title, '01 · الحبة والبداية', 'اقرأ الصورة الأصلية وحدود توثيقها قبل الانتقال إلى الأدوات.', -4.3, 2.2, 0, -8.4, 2),
    stop(items[1].title, '02 · الدلّة وأدوات التقديم', 'دلّة كبيرة للتفسير البصري إلى جانب الصورة الأصلية الموثقة.', -2.2, -4.8, 1, -5.6, -6),
    stop(items[2].title, '03 · المائدة المعاصرة', 'لقطة محددة من السعودية؛ ليست تعميماً على كل المجالس.', -4.3, -12.8, 2, -8.4, -13.7),
    stop(items[3].title, '04 · القهوة والتمر', 'الفناجين والتمر في عرض تفسيري بجوار المشهد المولّد المعلن.', 2.2, -10.7, 3, 5.6, -12.1),
    stop(items[4].title, '05 · انتقال الذاكرة', 'تصور بصري معاصر للجناح، وليس توثيقاً لمتحف قائم.', 0, -16.3, 4, 0, -20.3),
    stop(items[5].title, '06 · المهباش', 'نموذج تعليمي كبير: تجويف الطحن والمدق الخشبي، دون نسبة أثرية.', -1.7, -15.7, 5, -4.4, -17.6),
    stop(items[6].title, '07 · التحميص', 'تأمل المقلاة النحاسية ومقبضها والبن؛ نموذج مبسّط للمرحلة.', 1.65, -15.6, 6, 4.4, -17.6),
    stop(items[7].title, '08 · الفنجان والترحيب', 'فناجين عاجية بزخارف ذهبية على صينية؛ تفسير لشكل التقديم.', 2.25, -4.5, 7, 5.65, -5.5),
    stop(items[8].title, '09 · المبخرة والعطر', 'النموذج النحاسي يشرح حضور العطر ضمن سياق الضيافة.', 2.35, 2.85, 8, 5.65, 2),
  ];
  return { scene, camera, renderer, interactables, stops, bounds, obstacles, animatedObjects };
}
