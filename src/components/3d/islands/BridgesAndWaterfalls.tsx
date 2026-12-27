import { useMemo } from 'react';
import * as THREE from 'three';
import { BRIDGES, ISLANDS } from '../../../data/portfolioData';

function ArchedBridge({
  fromId,
  toId,
  color,
}: {
  fromId: keyof typeof ISLANDS;
  toId: keyof typeof ISLANDS;
  color: string;
}) {
  const from = ISLANDS[fromId];
  const to = ISLANDS[toId];

  const { planks, railLeftCurve, railRightCurve } = useMemo(() => {
    const start = new THREE.Vector3(...from.center);
    const end = new THREE.Vector3(...to.center);
    const dir = end.clone().sub(start).normalize();

    const p0 = start.clone().addScaledVector(dir, from.radius - 0.4);
    const p2 = end.clone().addScaledVector(dir, -(to.radius - 0.4));
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += 1.35;

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const count = 11;
    const plankItems: Array<{ pos: THREE.Vector3; quat: THREE.Quaternion }> = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const pos = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const mat = new THREE.Matrix4().lookAt(pos, pos.clone().add(tangent), up);
      const quat = new THREE.Quaternion().setFromRotationMatrix(mat);
      plankItems.push({ pos, quat });
    }

    const side = new THREE.Vector3().crossVectors(dir, up).normalize();
    const makeRail = (sign: number) =>
      new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(
          p0.clone().addScaledVector(side, sign * 0.72).add(new THREE.Vector3(0, 0.28, 0)),
          mid.clone().addScaledVector(side, sign * 0.72).add(new THREE.Vector3(0, 0.36, 0)),
          p2.clone().addScaledVector(side, sign * 0.72).add(new THREE.Vector3(0, 0.28, 0))
        ),
        20,
        0.04,
        8,
        false
      );

    return {
      planks: plankItems,
      railLeftCurve: makeRail(-1),
      railRightCurve: makeRail(1),
    };
  }, [from, to]);

  return (
    <group>
      {planks.map((p, idx) => (
        <mesh key={idx} position={p.pos} quaternion={p.quat} receiveShadow>
          <boxGeometry args={[1.28, 0.12, 0.48]} />
          <meshStandardMaterial
            color="#f6f1ff"
            emissive={color}
            emissiveIntensity={0.22}
            roughness={0.42}
          />
        </mesh>
      ))}
      <mesh geometry={railLeftCurve}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} toneMapped={false} />
      </mesh>
      <mesh geometry={railRightCurve}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function BridgesAndWaterfalls() {
  return (
    <group>
      {BRIDGES.map((b) => (
        <ArchedBridge key={`${b.from}-${b.to}`} fromId={b.from} toId={b.to} color={b.color} />
      ))}
    </group>
  );
}
