import * as THREE from 'three';

export function createTable(scene, width, height) {
  const tableGroup = new THREE.Group();

  const feltMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a5f2a,
    roughness: 0.9,
    metalness: 0.0
  });

  const tableTopGeometry = new THREE.BoxGeometry(width, 0.5, height);
  const tableTop = new THREE.Mesh(tableTopGeometry, feltMaterial);
  tableTop.position.y = -0.25;
  tableTop.receiveShadow = true;
  tableGroup.add(tableTop);

  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d2817,
    roughness: 0.6,
    metalness: 0.2
  });

  const railHeight = 1;
  const railWidth = 1.5;

  const leftRail = new THREE.Mesh(
    new THREE.BoxGeometry(railWidth, railHeight, height + railWidth * 2),
    railMaterial
  );
  leftRail.position.set(-width / 2 - railWidth / 2, railHeight / 2, 0);
  leftRail.castShadow = true;
  tableGroup.add(leftRail);

  const rightRail = new THREE.Mesh(
    new THREE.BoxGeometry(railWidth, railHeight, height + railWidth * 2),
    railMaterial
  );
  rightRail.position.set(width / 2 + railWidth / 2, railHeight / 2, 0);
  rightRail.castShadow = true;
  tableGroup.add(rightRail);

  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(width, railHeight, railWidth),
    railMaterial
  );
  topRail.position.set(0, railHeight / 2, -height / 2 - railWidth / 2);
  topRail.castShadow = true;
  tableGroup.add(topRail);

  const bottomRail = new THREE.Mesh(
    new THREE.BoxGeometry(width, railHeight, railWidth),
    railMaterial
  );
  bottomRail.position.set(0, railHeight / 2, height / 2 + railWidth / 2);
  bottomRail.castShadow = true;
  tableGroup.add(bottomRail);

  const legGeometry = new THREE.CylinderGeometry(0.5, 0.5, 5, 16);
  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x2d1f14,
    roughness: 0.7,
    metalness: 0.3
  });

  const legPositions = [
    [-width / 2 + 1, -2.5, -height / 2 + 1],
    [width / 2 - 1, -2.5, -height / 2 + 1],
    [-width / 2 + 1, -2.5, height / 2 - 1],
    [width / 2 - 1, -2.5, height / 2 - 1]
  ];

  legPositions.forEach(pos => {
    const leg = new THREE.Mesh(legGeometry, legMaterial);
    leg.position.set(...pos);
    leg.castShadow = true;
    tableGroup.add(leg);
  });

  const pocketGeometry = new THREE.CylinderGeometry(1, 1, 0.3, 32);
  const pocketMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 1,
    metalness: 0
  });

  const pockets = [];
  const pocketPositions = [
    [-width / 2, -0.1, -height / 2],
    [width / 2, -0.1, -height / 2],
    [-width / 2, -0.1, height / 2],
    [width / 2, -0.1, height / 2],
    [0, -0.1, -height / 2],
    [0, -0.1, height / 2]
  ];

  pocketPositions.forEach(pos => {
    const pocket = new THREE.Mesh(pocketGeometry, pocketMaterial);
    pocket.position.set(...pos);
    pockets.push(pocket);
    tableGroup.add(pocket);
  });

  const cushionGeometry = new THREE.BoxGeometry(width - 2, 0.3, 0.3);
  const cushionMaterial = new THREE.MeshStandardMaterial({
    color: 0x228b22,
    roughness: 0.8
  });

  const leftCushion = new THREE.Mesh(cushionGeometry, cushionMaterial);
  leftCushion.position.set(0, 0.4, -height / 2 + 0.3);
  tableGroup.add(leftCushion);

  const rightCushion = new THREE.Mesh(cushionGeometry, cushionMaterial);
  rightCushion.position.set(0, 0.4, height / 2 - 0.3);
  tableGroup.add(rightCushion);

  const topCushionGeometry = new THREE.BoxGeometry(0.3, 0.3, height - 2);

  const topCushion = new THREE.Mesh(topCushionGeometry, cushionMaterial);
  topCushion.position.set(-width / 2 + 0.3, 0.4, 0);
  tableGroup.add(topCushion);

  const bottomCushion = new THREE.Mesh(topCushionGeometry, cushionMaterial);
  bottomCushion.position.set(width / 2 - 0.3, 0.4, 0);
  tableGroup.add(bottomCushion);

  scene.add(tableGroup);

  return { table: tableGroup, pockets };
}

export function createPockets(width, height) {
  const pockets = [];
  const pocketPositions = [
    [-width / 2, -0.1, -height / 2],
    [width / 2, -0.1, -height / 2],
    [-width / 2, -0.1, height / 2],
    [width / 2, -0.1, height / 2],
    [0, -0.1, -height / 2],
    [0, -0.1, height / 2]
  ];

  pocketPositions.forEach(pos => {
    const pocket = new THREE.Object3D();
    pocket.position.set(...pos);
    pockets.push(pocket);
  });

  return pockets;
}