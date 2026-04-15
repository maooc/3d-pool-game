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

  if (distance < minDistance && distance > 0) {
    const nx = dx / distance;
    const nz = dz / distance;

    // 相对速度
    const dvx = ball1.userData.velocity.x - ball2.userData.velocity.x;
    const dvz = ball1.userData.velocity.z - ball2.userData.velocity.z;

    // 相对速度在碰撞法线方向的分量
    const dvn = dvx * nx + dvz * nz;

    // 只有相互靠近时才处理碰撞
    if (dvn > 0) {
      const restitution = 0.95;

      // 弹性碰撞公式（质量相等时）
      // 沿碰撞法线方向交换速度分量
      const v1n = ball1.userData.velocity.x * nx + ball1.userData.velocity.z * nz;
      const v2n = ball2.userData.velocity.x * nx + ball2.userData.velocity.z * nz;

      // 新的法线方向速度（考虑弹性系数）
      const newV1n = (v1n * (1 - restitution) + v2n * (1 + restitution)) / 2;
      const newV2n = (v2n * (1 - restitution) + v1n * (1 + restitution)) / 2;

      // 切线方向速度保持不变
      const v1tX = ball1.userData.velocity.x - v1n * nx;
      const v1tZ = ball1.userData.velocity.z - v1n * nz;
      const v2tX = ball2.userData.velocity.x - v2n * nx;
      const v2tZ = ball2.userData.velocity.z - v2n * nz;

      // 合成新速度
      ball1.userData.velocity.x = newV1n * nx + v1tX;
      ball1.userData.velocity.z = newV1n * nz + v1tZ;
      ball2.userData.velocity.x = newV2n * nx + v2tX;
      ball2.userData.velocity.z = newV2n * nz + v2tZ;

      // 分离重叠的球
      const overlap = minDistance - distance;
      ball1.position.x -= overlap * nx * 0.5;
      ball1.position.z -= overlap * nz * 0.5;
      ball2.position.x += overlap * nx * 0.5;
      ball2.position.z += overlap * nz * 0.5;
    }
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