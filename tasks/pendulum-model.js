const gravity = 9.81;
const samplesPerCycle = 240;

export function pendulumPeriod(length, angleDegrees) {
  // The complete elliptic integral for this amplitude is π / (2 AGM(1, cos(θ₀/2))).
  let arithmetic = 1;
  let geometric = Math.cos(angleDegrees * Math.PI / 360);
  while (Math.abs(arithmetic - geometric) > 1e-14) {
    [arithmetic, geometric] = [(arithmetic + geometric) / 2, Math.sqrt(arithmetic * geometric)];
  }
  return 2 * Math.PI * Math.sqrt(length / gravity) / arithmetic;
}

export function pendulumMotion(length, angleDegrees) {
  const period = pendulumPeriod(length, angleDegrees);
  const interval = period / samplesPerCycle;
  const acceleration = angle => -(gravity / length) * Math.sin(angle);
  const initialAngle = angleDegrees * Math.PI / 180;

  let angle = initialAngle;
  let velocity = 0;
  const samples = [angle];
  // Integrate θ″ = −(g/l) sin θ with fourth-order Runge–Kutta.
  for (let i = 1; i < samplesPerCycle; i++) {
    const firstA = acceleration(angle);
    const secondV = velocity + firstA * interval / 2;
    const secondA = acceleration(angle + velocity * interval / 2);
    const thirdV = velocity + secondA * interval / 2;
    const thirdA = acceleration(angle + secondV * interval / 2);
    const fourthV = velocity + thirdA * interval;
    const fourthA = acceleration(angle + thirdV * interval);
    angle += interval * (velocity + 2 * secondV + 2 * thirdV + fourthV) / 6;
    velocity += interval * (firstA + 2 * secondA + 2 * thirdA + fourthA) / 6;
    samples.push(angle);
  }
  samples.push(initialAngle);

  return {
    period,
    angleAt(time) {
      const point = (time % period) / interval;
      const index = Math.min(samplesPerCycle - 1, Math.floor(point));
      return samples[index] + (samples[index + 1] - samples[index]) * (point - index);
    },
  };
}
