"use client";
import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Tooth({ mode, drag }: { mode: string; drag: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null), spin = useRef(0);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const crown = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 64, 48), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const sq = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.75);
      let y = v.y * 0.8;
      if (v.y > 0.45) y += (Math.abs(v.x * v.z) * 0.7 - 0.12) * (v.y - 0.45) * 2; // cúspides
      p.setXYZ(i, sq(v.x) * (1 + v.y * 0.14), y, sq(v.z) * 0.85);
    }
    geo.computeVertexNormals(); return geo;
  }, []);
  useFrame((_, dt) => {
    if (!g.current) return;
    if (!still) spin.current += dt * 0.35;
    g.current.rotation.y = spin.current + drag.current;
    const s = mode === "odontopediatria" ? 0.75 : 1;
    g.current.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
  });
  const color = mode === "aclaramiento" ? "#ffffff" : "#e9e4d3";
  const endo = mode === "endodoncia", implant = mode === "implantes";
  return <group ref={g} position={[0, 0.35, 0]}>
    <mesh geometry={crown} position={[0, 0.5, 0]}>
      <meshPhysicalMaterial color={color} roughness={mode === "limpieza" || mode === "aclaramiento" ? 0.12 : 0.35} clearcoat={1} transparent opacity={endo ? 0.4 : 1} depthWrite={!endo} />
    </mesh>
    {[-0.45, 0.45].map((x) => implant ? null :
      <mesh key={x} position={[x, -0.6, 0]} rotation={[Math.PI, 0, -x * 0.3]}>
        <coneGeometry args={[0.42, 1.5, 32]} />
        <meshStandardMaterial color={color} roughness={0.4} transparent opacity={endo ? 0.4 : 1} depthWrite={!endo} />
      </mesh>)}
    {endo && [-0.3, 0.3].map((x) => <mesh key={x} position={[x, -0.15, 0]} rotation={[0, 0, x * 0.5]}>
      <cylinderGeometry args={[0.09, 0.03, 1.4, 12]} /><meshStandardMaterial color="#ef4444" emissive="#7f1d1d" /></mesh>)}
    {implant && <group position={[0, -0.6, 0]}>
      <mesh><cylinderGeometry args={[0.34, 0.2, 1.4, 24]} /><meshStandardMaterial color="#aab4bd" metalness={0.9} roughness={0.3} /></mesh>
      {[-0.5,-0.25,0,0.25,0.5].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3 + y * 0.08, 0.05, 8, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} /></mesh>)}
    </group>}
    {mode === "ortodoncia" && <group position={[0, 0.5, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 0.89, 1]}><torusGeometry args={[1, 0.035, 8, 80]} /><meshStandardMaterial color="#94a3b8" metalness={1} roughness={0.25} /></mesh>
      <mesh position={[0, 0, 0.9]}><boxGeometry args={[0.32, 0.28, 0.12]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} /></mesh>
    </group>}
  </group>;
}

export default function Tooth3D({ mode }: { mode: string }) {
  const [ok] = useState(() => { try { const c = document.createElement("canvas"); return !!c.getContext("webgl2"); } catch { return false; } });
  const drag = useRef(0), last = useRef<number | null>(null);
  if (!ok) return <p className="grid h-full place-items-center p-8 text-center">Tu navegador no puede mostrar el modelo 3D. Puedes revisar los tratamientos más abajo.</p>;
  return <div className="h-full cursor-grab touch-pan-y" aria-label="Modelo 3D de un diente. Arrastra para girarlo."
    onPointerDown={(e) => { last.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={(e) => { if (last.current !== null) { drag.current += (e.clientX - last.current) * 0.01; last.current = e.clientX; } }}
    onPointerUp={() => (last.current = null)} onPointerCancel={() => (last.current = null)}>
    <Canvas camera={{ position: [0, 1, 6], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={0.8} /><directionalLight position={[3, 5, 4]} intensity={2} />
      <pointLight position={[0, -1.4, 1]} color="#22c55e" intensity={8} />
      <Tooth mode={mode} drag={drag} />
      <mesh position={[0, -1.45, 0]}><cylinderGeometry args={[1.7, 1.9, 0.25, 64]} /><meshStandardMaterial color="#101714" /></mesh>
      <mesh position={[0, -1.31, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.5, 0.025, 8, 96]} /><meshBasicMaterial color="#4ade80" /></mesh>
    </Canvas>
  </div>;
}
