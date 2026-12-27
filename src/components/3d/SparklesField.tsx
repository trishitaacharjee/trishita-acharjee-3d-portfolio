import { Sparkles } from '@react-three/drei';
import { useWorldStore } from '../../store/useWorldStore';

export default function SparklesField() {
  const quality = useWorldStore((s) => s.quality);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const isLow = quality === 'low';
  const speed = reducedMotion ? 0.06 : 0.34;

  return (
    <group>
      <Sparkles
        count={isLow ? 42 : 120}
        scale={[46, 14, 48]}
        position={[0, 4.2, -3]}
        size={isLow ? 2.6 : 3.2}
        speed={speed}
        opacity={0.82}
        color="#fff6ff"
      />
      <Sparkles
        count={isLow ? 20 : 52}
        scale={[12, 6, 12]}
        position={[0, 2.2, -1]}
        size={4.0}
        speed={speed * 1.2}
        opacity={0.88}
        color="#a9f0ff"
      />
      {!isLow && (
        <Sparkles
          count={38}
          scale={[32, 8, 32]}
          position={[0, 2.5, -8]}
          size={3.8}
          speed={speed * 1.1}
          opacity={0.85}
          color="#ffe8a3"
        />
      )}
    </group>
  );
}
