import { Sparkles } from '@react-three/drei';

export default function SparklesField() {
  return (
    <group>
      {/* Dreamy white-lavender ambient sparkles */}
      <Sparkles
        count={95}
        scale={[20, 10, 20]}
        position={[0, 3.2, 0]}
        size={3.2}
        speed={0.32}
        opacity={0.85}
        color="#fff6ff"
      />
      {/* Cyan fairy dust around Welcome Island & central portal */}
      <Sparkles
        count={48}
        scale={[9, 5.5, 9]}
        position={[0, 2.2, -0.5]}
        size={4.4}
        speed={0.48}
        opacity={0.9}
        color="#a9f0ff"
      />
      {/* Soft golden motes near Tani */}
      <Sparkles
        count={24}
        scale={[4.2, 3.2, 4.2]}
        position={[1.4, 1.8, 1.4]}
        size={3.8}
        speed={0.55}
        opacity={0.85}
        color="#ffe8a3"
      />
    </group>
  );
}
