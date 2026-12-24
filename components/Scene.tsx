"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Edges, ContactShadows, Grid, Bounds } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { Config, MATERIALS } from "@/lib/catalog";
import { Panel } from "@/lib/engine";

function Part({ ps, k, open, explode }: { ps: Panel[]; k: Config; open: boolean; explode: number }) {
  const ref = useRef<THREE.Group>(null);
  const first = ps[0], S = 0.001;
  const hinge = first.move === "left" ? first.pos[0] - first.size[0] / 2 : first.move === "right" ? first.pos[0] + first.size[0] / 2 : 0;
  const hz = first.move === "left" || first.move === "right" ? first.pos[2] : 0;
  useFrame((_, dt) => {
    const g = ref.current; if (!g) return;
    const damp = THREE.MathUtils.damp;
    g.rotation.y = damp(g.rotation.y, open && first.move === "left" ? -1.7 : open && first.move === "right" ? 1.7 : 0, 6, dt);
    g.position.z = damp(g.position.z, (hz + (open && first.move === "drawer" ? k.d * 0.7 : 0)) * S, 6, dt);
  });
  return (
    <group ref={ref} position={[hinge * S, 0, hz * S]}>
      {ps.map((p, i) => {
        const e = 1 + explode;
        const at = [p.pos[0] * e - hinge, k.lift + (p.pos[1] - k.lift) * e, p.pos[2] * (1 + explode * 2) - hz];
        return (
          <mesh key={i} castShadow position={at.map(v => v * S) as [number, number, number]}>
            <boxGeometry args={p.size.map(v => v * S) as [number, number, number]} />
            <meshStandardMaterial color={MATERIALS[p.mat === "front" ? k.front : k.body].color} roughness={0.65} />
            <Edges color="#2b211b" />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Scene(props: { panels: Panel[]; k: Config; open: boolean; explode: number }) {
  const groups = new Map<string, Panel[]>();
  props.panels.forEach((p, i) => { const id = p.group ?? `s${i}`; groups.set(id, [...(groups.get(id) ?? []), p]); });
  return (
    <Canvas gl={{ preserveDrawingBuffer: true }} shadows camera={{ position: [2.4, 1.8, 3.4], fov: 40 }}>
      <color attach="background" args={["#dfe5df"]} />
      <hemisphereLight intensity={1.1} groundColor="#8a7a68" />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
      <Bounds key={props.k.name} fit clip observe margin={1.25}>
        <group>{[...groups].map(([id, ps]) => <Part key={id} ps={ps} {...props} />)}</group>
      </Bounds>
      <Grid infiniteGrid cellSize={0.1} sectionSize={1} cellColor="#b9c4bb" sectionColor="#8fa095" fadeDistance={12} />
      <ContactShadows opacity={0.4} scale={8} blur={2} />
      <OrbitControls makeDefault maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
