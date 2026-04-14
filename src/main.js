import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { updatePhysics, checkBallCollision, checkPocketCollision, checkWallCollision } from './physics.js';
import { createTable, createBall, createPockets } from './table.js';

let scene, camera, renderer, controls;
let balls = [];
let cueBall;
let pockets = [];
let table;
let isAiming = false;
let aimStartPos = new THREE.Vector2();
let aimEndPos = new THREE.Vector2();
let power = 0;
let maxPower = 100;
let isBallMoving = false;
let mouse = new THREE.Vector2();
let raycaster = new THREE.Raycaster();
let aimLine;

const BALL_RADIUS = 0.5;
const TABLE_WIDTH = 24;
const TABLE_HEIGHT = 12;

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1117);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 25, 20);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2.2;
  controls.minDistance = 15;
  controls.maxDistance = 50;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(10, 30, 10);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  scene.add(directionalLight);

  const tableData = createTable(scene, TABLE_WIDTH, TABLE_HEIGHT);
  table = tableData.table;
  pockets = tableData.pockets;

  createBalls();
  createAimLine();
  setupEventListeners();
  animate();
}

function createBalls() {
  balls = [];

  const cueBallMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.3
  });
  cueBall = createBall(0, 0, cueBallMaterial, 'cue');
  cueBall.position.set(-TABLE_WIDTH / 4, BALL_RADIUS, 0);
  balls.push(cueBall);
  scene.add(cueBall);

  const ballColors = [
    0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b,
    0x8b5cf6, 0xec4899, 0xf97316, 0x06b6d4,
    0x84cc16, 0x6366f1, 0x14b8a6, 0xeab308,
    0xa855f7, 0x64748b, 0xdc2626, 0x1d4ed8
  ];

  let ballIndex = 0;
  const startX = TABLE_WIDTH / 4;
  const startZ = 0;
  const spacing = BALL_RADIUS * 2.1;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col <= row; col++) {
      if (ballIndex >= 16) break;

      const z = (col - row / 2) * spacing;
      const ballMaterial = new THREE.MeshStandardMaterial({
        color: ballColors[ballIndex],
        roughness: 0.2,
        metalness: 0.3
      });

      const ball = createBall(ballIndex + 1, ballColors[ballIndex], ballMaterial, ballIndex + 1);
      ball.position.set(startX + row * spacing * 0.866, BALL_RADIUS, z);
      ball.userData.velocity = new THREE.Vector3(0, 0, 0);
      balls.push(ball);
      scene.add(ball);
      ballIndex++;
    }
  }
}

function createBall(id, color, material, type) {
  const geometry = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
  const ball = new THREE.Mesh(geometry, material);
  ball.castShadow = true;
  ball.receiveShadow = true;
  ball.userData.id = id;
  ball.userData.type = type;
  ball.userData.velocity = new THREE.Vector3(0, 0, 0);
  ball.userData.color = color;
  return ball;
}

function createAimLine() {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(6);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8
  });

  aimLine = new THREE.Line(geometry, material);
  aimLine.visible = false;
  scene.add(aimLine);
}

function updateAimLine(start, end) {
  const positions = aimLine.geometry.attributes.position.array;

  positions[0] = start.x;
  positions[1] = start.y;
  positions[2] = start.z;
  positions[3] = end.x;
  positions[4] = end.y;
  positions[5] = end.z;

  aimLine.geometry.attributes.position.needsUpdate = true;
}

function setupEventListeners() {
  window.addEventListener('resize', onWindowResize);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('keydown', onKeyDown);
}

function onMouseDown(event) {
  if (isBallMoving || cueBall.userData.inPocket) return;

  isAiming = true;
  aimStartPos.set(event.clientX, event.clientY);
  controls.enabled = false;
}

function onMouseMove(event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  if (isAiming) {
    aimEndPos.set(event.clientX, event.clientY);
    const dx = aimEndPos.x - aimStartPos.x;
    const dy = aimEndPos.y - aimStartPos.y;
    power = Math.min(maxPower, Math.sqrt(dx * dx + dy * dy) * 0.5);

    document.getElementById('power-fill').style.width = `${power}%`;
    document.getElementById('power-value').textContent = Math.round(power);

    const startMouse = new THREE.Vector2(
      (aimStartPos.x / window.innerWidth) * 2 - 1,
      -(aimStartPos.y / window.innerHeight) * 2 + 1
    );
    const endMouse = new THREE.Vector2(
      (aimEndPos.x / window.innerWidth) * 2 - 1,
      -(aimEndPos.y / window.innerHeight) * 2 + 1
    );

    raycaster.setFromCamera(startMouse, camera);
    const planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), -BALL_RADIUS);
    const startPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(planeY, startPoint);

    raycaster.setFromCamera(endMouse, camera);
    const endPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(planeY, endPoint);

    if (startPoint && endPoint) {
      const direction = new THREE.Vector3()
        .subVectors(startPoint, endPoint)
        .setY(0)
        .normalize();

      const aimEndPoint = cueBall.position.clone().add(direction.multiplyScalar(10));
      updateAimLine(cueBall.position.clone().setY(BALL_RADIUS), aimEndPoint);
      aimLine.visible = true;
    }
  }
}

function onMouseUp(event) {
  if (!isAiming) return;

  isAiming = false;
  controls.enabled = true;
  aimLine.visible = false;

  if (power > 5) {
    const startMouse = new THREE.Vector2(
      (aimStartPos.x / window.innerWidth) * 2 - 1,
      -(aimStartPos.y / window.innerHeight) * 2 + 1
    );
    const endMouse = new THREE.Vector2(
      (aimEndPos.x / window.innerWidth) * 2 - 1,
      -(aimEndPos.y / window.innerHeight) * 2 + 1
    );

    raycaster.setFromCamera(startMouse, camera);
    const planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), -BALL_RADIUS);
    const startPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(planeY, startPoint);

    raycaster.setFromCamera(endMouse, camera);
    const endPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(planeY, endPoint);

    if (startPoint && endPoint) {
      const direction = new THREE.Vector3()
        .subVectors(startPoint, endPoint)
        .setY(0)
        .normalize();

      const force = power * 0.15;
      cueBall.userData.velocity.set(
        direction.x * force,
        0,
        direction.z * force
      );

      document.getElementById('message').textContent = '';
    }
  }

  power = 0;
  document.getElementById('power-fill').style.width = '0%';
  document.getElementById('power-value').textContent = '0';
}

function onKeyDown(event) {
  if (event.code === 'Space') {
    resetCueBall();
  } else if (event.code === 'KeyR') {
    resetGame();
  }
}

function resetCueBall() {
  if (!cueBall.userData.inPocket) return;

  cueBall.position.set(-TABLE_WIDTH / 4, BALL_RADIUS, 0);
  cueBall.userData.velocity.set(0, 0, 0);
  cueBall.userData.inPocket = false;
  cueBall.visible = true;

  document.getElementById('ball-status').textContent = '在桌上';
  document.getElementById('ball-status').classList.remove('in-pocket');
  document.getElementById('message').textContent = '白球已重新摆放';
}

function resetGame() {
  balls.forEach(ball => scene.remove(ball));
  balls = [];
  createBalls();

  document.getElementById('message').textContent = '游戏已重置';
}

function checkCueBallPocketed() {
  if (cueBall.userData.inPocket) return;

  for (const pocket of pockets) {
    const distance = Math.sqrt(
      Math.pow(cueBall.position.x - pocket.position.x, 2) +
      Math.pow(cueBall.position.z - pocket.position.z, 2)
    );

    if (distance < 1) {
      cueBall.userData.inPocket = true;
      cueBall.visible = false;
      document.getElementById('ball-status').textContent = '已落袋';
      document.getElementById('ball-status').classList.add('in-pocket');
      document.getElementById('message').textContent = '白球落袋！按 SPACE 重新摆放';
      return true;
    }
  }
  return false;
}

function updateBalls(deltaTime) {
  let anyMoving = false;
  const friction = 0.985;
  const minVelocity = 0.001;

  for (const ball of balls) {
    if (ball.userData.inPocket) continue;

    const velocity = ball.userData.velocity;

    if (velocity.length() > minVelocity) {
      ball.position.x += velocity.x * deltaTime * 60;
      ball.position.z += velocity.z * deltaTime * 60;

      ball.userData.velocity.multiplyScalar(friction);

      if (ball.userData.velocity.length() < minVelocity) {
        ball.userData.velocity.set(0, 0, 0);
      }

      anyMoving = true;
    }
  }

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      if (balls[i].userData.inPocket || balls[j].userData.inPocket) continue;
      checkBallCollision(balls[i], balls[j]);
    }
  }

  for (const ball of balls) {
    if (ball.userData.inPocket) continue;
    checkWallCollision(ball, TABLE_WIDTH, TABLE_HEIGHT);
    checkPocketCollision(ball, pockets);
  }

  checkCueBallPocketed();

  isBallMoving = anyMoving;
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

let lastTime = 0;
function animate(currentTime) {
  requestAnimationFrame(animate);

  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  updateBalls(deltaTime);

  controls.update();
  renderer.render(scene, camera);
}

init();