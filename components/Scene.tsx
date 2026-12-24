"use client";
import { Canvas, useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Edges, ContactShadows, Grid, Bounds } from "@react-three/drei";
import { useEffect, useRef, MutableRefObject } from "react";
import * as THREE from "three";
import { Config, MATERIALS } from "@/lib/catalog";
import { Panel } from "@/lib/engine";

type Edit = { selected: string | null; onSelect: (id: string) => void; onMove: (id: string, x: number, y: number) => void };
export type Picker = (cx: number, cy: number) => { x: number; y: number };

function Front({ on, k }: { on: boolean; k: Config }) {
  const get = useThree(v => v.get);
  useEffect(() => {
    if (!on) return;
    const { camera, controls } = get(), y = (k.lift + k.h / 2) / 1000;
    camera.position.set(0, y, (Math.max(k.w, k.h) / 1000) * 1.7 + 0.8);
    const c = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    c?.target.set(0, y, 0); c?.update();
  }, [on, get, k.w, k.h, k.lift]);
  return null;
}

function Drop({ picker }: { picker: MutableRefObject<Picker | null> }) {
  const { camera, gl } = useThree();
  picker.current = (cx, cy) => {
    const b = gl.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(), at = new THREE.Vector3();
    ray.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), camera);
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), at);
    return { x: at.x * 1000, y: at.y * 1000 };
  };
  return null;
}

function Part({ ps, k, open, explode, selected, onSelect, onMove }: { ps: Panel[]; k: Config; open: boolean; explode: number } & Edit) {
  const get = useThree(v => v.get);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const extra = k.extras?.find(x => x.id === ps[0].extra);
  const hit = (e: ThreeEvent<PointerEvent>) => e.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -(extra?.z ?? 0) / 1000), new THREE.Vector3());
  const stop = () => { grab.current = null; const c = get().controls as unknown as { enabled: boolean } | null; if (c) c.enabled = true; };
  const drag = extra && {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation(); onSelect(extra.id); const at = hit(e); if (!at) return;
      grab.current = { dx: extra.x - at.x * 1000, dy: extra.y - at.y * 1000 };
      const c = get().controls as unknown as { enabled: boolean } | null; if (c) c.enabled = false;
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const at = grab.current && hit(e); if (!at) return;
      onMove(extra.id, at.x * 1000 + grab.current!.dx, at.y * 1000 + grab.current!.dy);
    },
    onPointerUp: stop, onLostPointerCapture: stop,
  };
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
    <group ref={ref} {...drag} position={[hinge * S, 0, hz * S]}>
      {ps.map((p, i) => {
        const e = 1 + explode;
        const at = [p.pos[0] * e - hinge, k.lift + (p.pos[1] - k.lift) * e, p.pos[2] * (1 + explode * 2) - hz];
        return (
          <mesh key={i} castShadow rotation={[0, ((p.rot ?? 0) * Math.PI) / 180, 0]} position={at.map(v => v * S) as [number, number, number]}>
            {p.shape === "cyl" ? <cylinderGeometry args={[p.size[0] * S / 2, p.size[0] * S / 2, p.size[1] * S, 40]} />
              : p.shape === "rod" ? <cylinderGeometry args={[p.size[1] * S / 2, p.size[1] * S / 2, p.size[0] * S, 20]} onUpdate={g => { if (!g.userData.r) { g.rotateZ(Math.PI / 2); g.userData.r = true; } }} />
              : p.name === "Düğme kulp" ? <sphereGeometry args={[p.size[0] * S / 2, 20, 14]} />
              : <boxGeometry args={p.size.map(v => v * S) as [number, number, number]} />}
            <meshStandardMaterial color={p.color ?? MATERIALS[p.mat === "front" ? k.front : MATERIALS[p.mat] ? p.mat : k.body].color}
              roughness={["metal", "ayna", "cam"].includes(p.mat) ? 0.15 : 0.65} metalness={p.mat === "metal" || p.mat === "ayna" ? 0.6 : 0}
              transparent={p.mat === "cam"} opacity={p.mat === "cam" ? 0.35 : 1} emissive={p.mat === "led" ? "#ffd36b" : "#000000"} />
            <Edges color={extra && selected === extra.id ? "#f2b705" : "#2b211b"} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Scene(props: { panels: Panel[]; k: Config; open: boolean; explode: number; picker: MutableRefObject<Picker | null>; front: boolean; onClear: () => void } & Edit) {
  const groups = new Map<string, Panel[]>();
  props.panels.forEach((p, i) => { const id = p.group ?? `s${i}`; groups.set(id, [...(groups.get(id) ?? []), p]); });
  return (
    <Canvas onPointerMissed={props.onClear} gl={{ preserveDrawingBuffer: true }} shadows camera={{ position: [2.4, 1.8, 3.4], fov: 40 }}>
      <color attach="background" args={["#dfe5df"]} />
      <hemisphereLight intensity={1.1} groundColor="#8a7a68" />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
      <Front on={props.front} k={props.k} />
      <Drop picker={props.picker} />
      <Bounds key={props.k.name} fit clip observe margin={1.25}>
        <group><mesh visible={false} position={[0, (props.k.lift + props.k.h / 2) / 1000, 0]}><boxGeometry args={[props.k.w / 1000, props.k.h / 1000, props.k.d / 1000]} /></mesh>{[...groups].map(([id, ps]) => <Part key={id} ps={ps} {...props} />)}</group>
      </Bounds>
      <Grid infiniteGrid cellSize={0.1} sectionSize={1} cellColor="#b9c4bb" sectionColor="#8fa095" fadeDistance={12} />
      <ContactShadows opacity={0.4} scale={8} blur={2} />
      <OrbitControls makeDefault enableRotate={!props.front} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
