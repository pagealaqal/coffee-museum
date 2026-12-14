import * as THREE from './vendor/three.module.js';
import { items } from './exhibits.js?v=360-3';
import { buildGallery } from './gallery.js?v=360-3';

const $ = id => document.getElementById(id);
const { scene, camera, renderer, interactables, stops, bounds, obstacles = [], animatedObjects = [] } = buildGallery(items);
$('scene').appendChild(renderer.domElement);
const canvas = renderer.domElement;
canvas.style.touchAction = 'none';
const keys = new Set();
const movement = new Set();
const heldTurns = new Map();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();
const up = new THREE.Vector3(0, 1, 0);
let yaw = 0, pitch = 0, currentStop = 0, entered = false, drag = null, toastTimer, totalRotation = 0;

function isBlocked() {
  return !entered || !$('modal').hidden || !$('helpPanel').hidden || !$('mapPanel').hidden;
}
function applyRotation() {
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  const degrees = ((-yaw * 180 / Math.PI) % 360 + 360) % 360;
  $('headingValue').textContent = `${Math.round(degrees) % 360}°`;
}
function rotateBy(angle) {
  yaw += angle; // Deliberately unlimited: any number of full horizontal rotations.
  totalRotation += angle;
  applyRotation();
}
function rotateStep(side) {
  if (!isBlocked()) rotateBy((side === 'left' ? 1 : -1) * Math.PI / 12);
}
function clearInput() {
  keys.clear(); movement.clear(); heldTurns.clear(); drag = null;
  document.querySelectorAll('.active').forEach(button => button.classList.remove('active'));
}
function updateZone(index) {
  currentStop = index;
  const stop = stops[index];
  $('zoneNo').textContent = stop.sub;
  $('zoneName').textContent = stop.name;
  $('zoneHint').textContent = stop.hint;
  document.querySelectorAll('.stop-button').forEach((b, i) => b.classList.toggle('selected', i === index));
}
function goStop(index) {
  clearInput();
  index = ((index % stops.length) + stops.length) % stops.length;
  const stop = stops[index];
  camera.position.set(stop.x, 1.68, stop.z);
  yaw = stop.yaw; pitch = stop.pitch ?? 0;
  applyRotation(); updateZone(index);
}
function nearestZone() {
  let nearest = 0, distance = Infinity;
  stops.forEach((stop, index) => {
    const d = Math.hypot(camera.position.x - stop.x, camera.position.z - stop.z);
    if (d < distance) { nearest = index; distance = d; }
  });
  if (nearest !== currentStop) updateZone(nearest);
}
function showToast(text) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  $('toast').classList.add('show');
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3200);
}
function openItem(item) {
  if (!item) return;
  clearInput();
  $('modalImg').src = item.image;
  $('modalImg').alt = item.title;
  $('modalImg').hidden = !item.image;
  $('modalTitle').textContent = item.title;
  $('modalTag').textContent = `${item.type} · ${item.context}`;
  $('modalDesc').textContent = item.desc;
  $('modalFacts').replaceChildren();
  for (const [label, field] of [['لماذا اخترناه؟ وما المعنى الذي يحمله؟', 'desc'], ['الأداة المستخدمة وتاريخ الاستخدام', 'toolDate'], ['مدى مساهمة الأداة', 'aiContribution'], ['الأمر النصي (Prompt) النهائي', 'prompt'], ['التدخل البشري: ماذا عدّلنا أو أضفنا؟', 'human'], ['المصدر المرجعي', 'source'], ['الحقوق والإذن', 'rights'], ['ما رصدناه من تحيز أو إغفال، وكيف صحّحناه؟', 'note']]) {
    if (!item[field]) continue;
    const row = document.createElement('div'), bold = document.createElement('b');
    bold.textContent = `${label}: `;
    row.append(bold, document.createTextNode(item[field] ?? ''));
    $('modalFacts').append(row);
  }
  $('modal').hidden = false;
  $('closeModal').focus();
}
function pick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
  camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactables, true);
  if (!hits.length) return;
  let target = hits[0].object;
  while (target && !target.userData.item) target = target.parent;
  if (target?.userData.item) openItem(target.userData.item);
}

// Taps turn immediately; holding continues after 260ms. No dependence on pointer lock.
document.querySelectorAll('[data-look]').forEach(button => {
  const side = button.dataset.look;
  button.addEventListener('pointerdown', event => {
    if (isBlocked() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    rotateStep(side);
    button.classList.add('active');
    heldTurns.set(event.pointerId, { side, start: performance.now(), button });
    button.setPointerCapture?.(event.pointerId);
  });
  const release = event => { heldTurns.delete(event.pointerId); button.classList.remove('active'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => button.addEventListener(name, release));
  button.addEventListener('click', event => { if (event.detail === 0) rotateStep(side); });
});
document.querySelectorAll('[data-move]').forEach(button => {
  const direction = button.dataset.move;
  button.addEventListener('pointerdown', event => {
    if (isBlocked()) return;
    event.preventDefault();
    movement.add(direction); button.classList.add('active');
    button.setPointerCapture?.(event.pointerId);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => button.addEventListener(name, () => {
    movement.delete(direction); button.classList.remove('active');
  }));
});
canvas.addEventListener('pointerdown', event => {
  if (isBlocked() || drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
  event.preventDefault();
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
  canvas.setPointerCapture?.(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id || isBlocked()) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 7) drag.moved = true;
  if (drag.moved) {
    rotateBy(-dx * 0.005);
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.0035, -0.85, 0.85);
    applyRotation();
  }
  drag.x = event.clientX; drag.y = event.clientY;
});
canvas.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const tapped = !drag.moved;
  drag = null;
  if (tapped && !isBlocked()) pick(event.clientX, event.clientY);
});
['pointercancel', 'lostpointercapture'].forEach(name => canvas.addEventListener(name, event => { if (drag?.id === event.pointerId) drag = null; }));
const controlCodes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
document.addEventListener('keydown', event => {
  if (event.code === 'Escape') {
    $('modal').hidden = true; $('helpPanel').hidden = true; $('mapPanel').hidden = true;
    clearInput(); return;
  }
  if (isBlocked() || !controlCodes.includes(event.code)) return;
  event.preventDefault(); keys.add(event.code);
});
document.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });
function permittedPosition(x, z) {
  return obstacles.every(o => Math.abs(x - o.x) > o.halfX + 0.3 || Math.abs(z - o.z) > o.halfZ + 0.3);
}
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.06);
  if (!isBlocked()) {
    let turn = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyQ')) turn += 1;
    if (keys.has('ArrowRight') || keys.has('KeyE')) turn -= 1;
    for (const hold of heldTurns.values()) if (performance.now() - hold.start > 260) turn += hold.side === 'left' ? 1 : -1;
    if (turn) rotateBy(turn * Math.PI / 2 * dt);
    let forward = 0, sideways = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp') || movement.has('forward')) forward += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown') || movement.has('back')) forward -= 1;
    if (keys.has('KeyA') || movement.has('left')) sideways -= 1;
    if (keys.has('KeyD') || movement.has('right')) sideways += 1;
    if (forward || sideways) {
      const motion = new THREE.Vector3(sideways, 0, -forward).normalize().applyAxisAngle(up, yaw).multiplyScalar(3.4 * dt);
      const nextX = THREE.MathUtils.clamp(camera.position.x + motion.x, bounds.minX, bounds.maxX);
      const nextZ = THREE.MathUtils.clamp(camera.position.z + motion.z, bounds.minZ, bounds.maxZ);
      if (permittedPosition(nextX, camera.position.z)) camera.position.x = nextX;
      if (permittedPosition(camera.position.x, nextZ)) camera.position.z = nextZ;
      nearestZone();
    }
  }
  for (const object of animatedObjects) object.rotation.y += dt * 0.06;
  renderer.render(scene, camera);
}
$('startBtn').onclick = () => {
  entered = true; $('welcome').hidden = true; goStop(0);
  showToast('انقر يسار/يمين أو اسحب المشهد للنظر حولك 360°');
};
$('mapBtn').onclick = () => { clearInput(); $('mapPanel').hidden = !$('mapPanel').hidden; };
$('closeMap').onclick = () => { $('mapPanel').hidden = true; };
$('helpBtn').onclick = () => { clearInput(); $('helpPanel').hidden = false; };
['closeHelp', 'helpDone'].forEach(id => { $(id).onclick = () => { $('helpPanel').hidden = true; }; });
$('closeModal').onclick = () => { $('modal').hidden = true; };
['modal', 'helpPanel'].forEach(id => { $(id).onclick = event => { if (event.target === $(id)) $(id).hidden = true; }; });
$('nextBtn').onclick = () => goStop(currentStop + 1);
$('prevBtn').onclick = () => goStop(currentStop - 1);
$('resetBtn').onclick = () => { clearInput(); yaw = stops[currentStop].yaw; pitch = stops[currentStop].pitch ?? 0; applyRotation(); };
$('infoBtn').onclick = () => { const i = stops[currentStop].itemIndex; i != null ? openItem(items[i]) : showToast('اختر معروضًا من مسار الزيارة أو انقر عليه داخل القاعة.'); };
stops.forEach((stop, index) => {
  const button = document.createElement('button'); button.className = 'stop-button'; button.dataset.stop = String(index);
  const number = document.createElement('span'); number.className = 'stop-number'; number.textContent = index === 0 ? 'م' : String(index);
  const text = document.createElement('span'), title = document.createElement('strong'), subtitle = document.createElement('small');
  title.textContent = stop.name; subtitle.textContent = stop.sub;
  text.append(title, subtitle); button.append(number, text);
  button.onclick = () => { goStop(index); $('mapPanel').hidden = true; };
  $('stopList').append(button);
});
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
});
goStop(0); animate();
window.MUSEUM_READY = true;
window.dispatchEvent(new Event('museum-ready'));
window.MuseumControls = Object.freeze({
  getState: () => ({ yaw, pitch, heading: ((-yaw * 180 / Math.PI) % 360 + 360) % 360, totalRotation, position: camera.position.toArray(), currentStop, entered, artifacts: items.length, stopped: isBlocked() }),
});
$('startBtn').disabled = false;
$('startBtn').textContent = 'ابدأ زيارة المتحف';
