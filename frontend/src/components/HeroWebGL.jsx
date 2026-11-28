import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function BlockchainScene({ pulseTrigger }) {
  const rootRef = useRef();
  const coreRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const ring3Ref = useRef();
  const particlesRef = useRef();
  const pulseRef = useRef(0);
  const { pointer } = useThree();

  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseRef.current = 1;
    }
  }, [pulseTrigger]);

  // Precompute network nodes on a spherical shell & connecting edges
  const { nodePositions, linePositions, particlePositions } = useMemo(() => {
    const nodes = [];
    const nodeCount = 26;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const radius = 2.05;

    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      nodes.push(
        new THREE.Vector3(
          Math.cos(theta) * r * radius,
          y * radius,
          Math.sin(theta) * r * radius
        )
      );
    }

    const edges = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 1.85) {
          edges.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
        }
      }
    }

    const pCount = 150;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const dist = 2.5 + Math.random() * 2.6;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      pArr[i * 3] = dist * Math.sin(b) * Math.cos(a);
      pArr[i * 3 + 1] = dist * Math.sin(b) * Math.sin(a);
      pArr[i * 3 + 2] = dist * Math.cos(b);
    }

    return {
      nodePositions: nodes,
      linePositions: new Float32Array(edges),
      particlePositions: pArr,
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - delta * 1.6);
    }
    const pulseScale = 1 + Math.sin(pulseRef.current * Math.PI) * 0.14;

    if (rootRef.current) {
      rootRef.current.rotation.y += delta * 0.14;
      // Subtle mouse parallax
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        pointer.y * 0.22,
        0.05
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        -pointer.x * 0.18,
        0.05
      );
      rootRef.current.scale.setScalar(pulseScale);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.22;
      coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
    }

    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.25;
    if (ring2Ref.current) ring2Ref.current.rotation.x -= delta * 0.2;
    if (ring3Ref.current) ring3Ref.current.rotation.y += delta * 0.18;

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.04;
      particlesRef.current.rotation.x = Math.sin(t * 0.15) * 0.08;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[5, 5, 5]} intensity={2.2} color="#16C8FF" />
      <pointLight position={[-5, -4, -3]} intensity={1.6} color="#4778FF" />
      <pointLight position={[0, 0, 3]} intensity={1.2} color="#8DEBFF" />

      <group ref={rootRef}>
        {/* Central holographic crystalline sphere */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.18, 2]} />
          <meshPhysicalMaterial
            color="#0A1224"
            emissive="#16C8FF"
            emissiveIntensity={0.35}
            roughness={0.18}
            metalness={0.75}
            transparent
            opacity={0.75}
            clearcoat={1}
          />
        </mesh>

        {/* Outer wireframe lattice */}
        <mesh>
          <icosahedronGeometry args={[1.48, 1]} />
          <meshBasicMaterial
            color="#16C8FF"
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Interconnected network lines */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={linePositions.length / 3}
              array={linePositions}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#16C8FF" transparent opacity={0.38} />
        </lineSegments>

        {/* Glowing network nodes */}
        {nodePositions.map((pos, idx) => (
          <mesh key={idx} position={[pos.x, pos.y, pos.z]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color={idx % 3 === 0 ? "#8DEBFF" : "#4778FF"} />
          </mesh>
        ))}

        {/* Orbital Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[2.35, 0.012, 12, 96]} />
          <meshBasicMaterial color="#16C8FF" transparent opacity={0.48} />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-Math.PI / 3.2, 0.6, 0.2]}>
          <torusGeometry args={[2.65, 0.01, 12, 96]} />
          <meshBasicMaterial color="#4778FF" transparent opacity={0.38} />
        </mesh>

        <mesh ref={ring3Ref} rotation={[0.45, Math.PI / 4, 0]}>
          <torusGeometry args={[2.95, 0.008, 12, 96]} />
          <meshBasicMaterial color="#8DEBFF" transparent opacity={0.22} />
        </mesh>
      </group>

      {/* Ambient Floating Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color="#8DEBFF"
          transparent
          opacity={0.65}
          sizeAttenuation
        />
      </points>
    </>
  );
}

function isWebGLSupported() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function HeroWebGL() {
  const [webglOk, setWebglOk] = useState(true);
  const [pulseTrigger, setPulseTrigger] = useState(0);

  useEffect(() => {
    setWebglOk(isWebGLSupported());
  }, []);

  if (!webglOk) {
    return (
      <div className="relative flex h-[340px] w-full items-center justify-center rounded-3xl border border-[#16C8FF]/20 bg-[#0A1224]/70">
        <div className="h-44 w-44 rounded-full border border-[#16C8FF]/40 bg-gradient-to-br from-[#16C8FF]/20 to-[#4778FF]/20 shadow-glow-strong" />
      </div>
    );
  }

  return (
    <div
      onClick={() => setPulseTrigger((n) => n + 1)}
      title="Interactive 3D Blockchain Network (Click to pulse)"
      className="relative h-[360px] w-full cursor-pointer sm:h-[440px] lg:h-[500px]"
    >
      {/* Soft radial glow behind the 3D sphere */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-[#16C8FF]/15 blur-[90px]" />
      </div>

      <Canvas
        camera={{ position: [0, 0, 6.4], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <BlockchainScene pulseTrigger={pulseTrigger} />
      </Canvas>
    </div>
  );
}

