import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

const FloatingParticles = () => {
  const points = useRef();

  // Create random particles
  const particleCount = 1000;
  const positions = useMemo(() => {
    const p = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      p[i * 3] = (Math.random() - 0.5) * 50;
      p[i * 3 + 1] = (Math.random() - 0.5) * 50;
      p[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return p;
  }, [particleCount]);

  useFrame((state, delta) => {
    points.current.rotation.x -= delta / 10;
    points.current.rotation.y -= delta / 15;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.05} 
        color="#0ea5e9" 
        sizeAttenuation={true} 
        transparent={true} 
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const ThreeBackground = () => {
  return (
    <div className="fixed inset-0 z-[-1] bg-black bg-gradient-to-b from-black to-dark-900 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <fog attach="fog" args={['#000000', 5, 25]} />
        <Stars radius={50} depth={50} count={1000} factor={3} saturation={0} fade speed={1} />
        <FloatingParticles />
      </Canvas>
    </div>
  );
};

export default ThreeBackground;
