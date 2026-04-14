import * as THREE from 'three';

export function updatePhysics(ball, deltaTime) {
  const gravity = 9.8;
  const friction = 0.99;

  if (!ball.userData.velocity) {
    ball.userData.velocity = new THREE.Vector3(0, 0, 0);
  }

  ball.userData.velocity.x *= friction;
  ball.userData.velocity.z *= friction;

  ball.position.x += ball.userData.velocity.x * deltaTime * 60;
  ball.position.z += ball.userData.velocity.z * deltaTime * 60;
}

export function checkBallCollision(ball1, ball2) {
  const dx = ball2.position.x - ball1.position.x;
  const dz = ball2.position.z - ball1.position.z;
  const distance = Math.sqrt(dx * dx + dz * dz);
  const minDistance = 1.0;

  if (distance < minDistance && distance > 0.0001) {
    const nx = dx / distance;
    const nz = dz / distance;

    const dvx = ball1.userData.velocity.x - ball2.userData.velocity.x;
    const dvz = ball1.userData.velocity.z - ball2.userData.velocity.z;

    const dvn = dvx * nx + dvz * nz;

    if (dvn > 0) {
      const restitution = 0.95;
      const impulse = (1 + restitution) * dvn / 2;

      ball1.userData.velocity.x -= impulse * nx;
      ball1.userData.velocity.z -= impulse * nz;
      ball2.userData.velocity.x += impulse * nx;
      ball2.userData.velocity.z += impulse * nz;
    }

    const overlap = minDistance - distance;
    const separationRatio = overlap / distance * 0.51;
    ball1.position.x -= dx * separationRatio;
    ball1.position.z -= dz * separationRatio;
    ball2.position.x += dx * separationRatio;
    ball2.position.z += dz * separationRatio;
  }
}

export function checkWallCollision(ball, tableWidth, tableHeight) {
  const ballRadius = 0.5;
  const wallBounce = 0.8;

  if (ball.position.x - ballRadius < -tableWidth / 2) {
    ball.position.x = -tableWidth / 2 + ballRadius;
    ball.userData.velocity.x *= -wallBounce;
  }
  if (ball.position.x + ballRadius > tableWidth / 2) {
    ball.position.x = tableWidth / 2 - ballRadius;
    ball.userData.velocity.x *= -wallBounce;
  }
  if (ball.position.z - ballRadius < -tableHeight / 2) {
    ball.position.z = -tableHeight / 2 + ballRadius;
    ball.userData.velocity.z *= -wallBounce;
  }
  if (ball.position.z + ballRadius > tableHeight / 2) {
    ball.position.z = tableHeight / 2 - ballRadius;
    ball.userData.velocity.z *= -wallBounce;
  }
}

export function checkPocketCollision(ball, pockets) {
  const pocketRadius = 1.0;
  const ballRadius = 0.5;

  for (const pocket of pockets) {
    const dx = ball.position.x - pocket.position.x;
    const dz = ball.position.z - pocket.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < pocketRadius - ballRadius * 0.5) {
      ball.userData.velocity.set(0, 0, 0);
      ball.position.set(pocket.position.x, -10, pocket.position.z);
      ball.userData.inPocket = true;
      return true;
    }
  }
  return false;
}

export function applyFriction(ball, frictionCoefficient) {
  const speed = Math.sqrt(
    ball.userData.velocity.x ** 2 +
    ball.userData.velocity.z ** 2
  );

  if (speed > 0.001) {
    const newSpeed = speed * (1 - frictionCoefficient);
    const ratio = newSpeed / speed;

    ball.userData.velocity.x *= ratio;
    ball.userData.velocity.z *= ratio;
  } else {
    ball.userData.velocity.set(0, 0, 0);
  }
}

export function calculateImpactVelocity(ball1, ball2) {
  const dx = ball2.position.x - ball1.position.x;
  const dz = ball2.position.z - ball1.position.z;
  const distance = Math.sqrt(dx * dx + dz * dz);

  if (distance === 0) return 0;

  const nx = dx / distance;
  const nz = dz / distance;

  const v1 = ball1.userData.velocity.x * nx + ball1.userData.velocity.z * nz;
  const v2 = ball2.userData.velocity.x * nx + ball2.userData.velocity.z * nz;

  return Math.abs(v1 - v2);
}