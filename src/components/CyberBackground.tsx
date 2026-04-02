import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ParticleNodes = () => {
  const count = 150;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Create abstract data geometric cores (dodecahedrons for a tech feel)
  const geometry = useMemo(() => new THREE.DodecahedronGeometry(0.15, 0), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: '#FF6B00', 
    emissive: '#CC4400', 
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 1.0,
    wireframe: true 
  }), []);

  // Initialize random positions and rotations
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
        temp.push({
            x: (Math.random() - 0.5) * 40,
            y: (Math.random() - 0.5) * 40,
            z: (Math.random() - 0.5) * 20 - 10,
            speed: 0.05 + Math.random() * 0.1,
            rotationSpeed: (Math.random() - 0.5) * 0.02
        });
    }
    return temp;
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;
    
    particles.forEach((particle, i) => {
        particle.y += particle.speed * 0.5; // very slow ascending float
        
        // Loop back to bottom
        if (particle.y > 20) {
            particle.y = -20;
            particle.x = (Math.random() - 0.5) * 40;
        }

        dummy.position.set(particle.x, particle.y, particle.z);
        dummy.rotation.x += particle.rotationSpeed;
        dummy.rotation.y += particle.rotationSpeed;
        dummy.updateMatrix();
        
        meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, count]}>
    </instancedMesh>
  );
};

export const CyberBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-black">
      {/* Absolute Pure Black Backdrop with very subtle center orange radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1A0A00] via-black to-black opacity-80" />
      
      {/* 3D Space Elements */}
      <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <fog attach="fog" args={['#000000', 10, 30]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 0, 5]} intensity={2} color="#FF6B00" />
        
        <ParticleNodes />
      </Canvas>
      
      {/* Scanline overlay for that subtle retro-tech monitor feel */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_4px] opacity-20 pointer-events-none" />
    </div>
  );
};
