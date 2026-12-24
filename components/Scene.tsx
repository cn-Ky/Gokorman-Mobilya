"use client";
import { Canvas, useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Edges, ContactShadows, Grid, Bounds, Html } from "@react-three/drei";
import { useEffect, useRef, MutableRefObject } from "react";
import * as THREE from "three";
import { Config, MATERIALS } from "@/lib/catalog";
import { Panel } from "@/lib/engine";

type Edit = { selected: string | null; onSelect: (id: string) => void; onMove: (id: string, x: number, v: number, floor: boolean) => void };
export type Picker = (cx: number, cy: number) => { x: number; y?: number; z?: number };

const cache = new Map<string, THREE.CanvasTexture>();
function wood(color: string) {
  let t = cache.get(color);
  if (t) return t;
  const el = document.createElement("canvas"); el.width = el.height = 256;
  const c = el.getContext("2d")!; c.fillStyle = color; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = (i * 97) % 256; c.strokeStyle = `rgba(60,30,10,${0.08 + (i % 5) * 0.035})`; c.lineWidth = 1 + (i % 3);
    c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (i % 7) - 3, 80, x - (i % 9) + 4, 170, x, 256); c.stroke();
  }
  t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; cache.set(color, t); return t;
}

function View({ view, k }: { view: string; k: Config }) {
  const get = useThree(v => v.get);
  useEffect(() => {
    if (view === "serbest") return;
    const { camera, controls } = get(), y = (k.lift + k.h / 2) / 1000;
    const dist = (Math.max(k.w, k.h, k.d) / 1000) * 1.7 + 0.8;
    camera.position.set(0, view === "ust" ? y + dist : y, view === "ust" ? 0.001 : dist);
    const c = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    c?.target.set(0, y, 0); c?.update();
  }, [view, get, k.w, k.h, k.lift]);
  return null;
}

function Drop({ picker, top }: { picker: MutableRefObject<Picker | null>; top: boolean }) {
  const { camera, gl } = useThree();
  picker.current = (cx, cy) => {
    const b = gl.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(), at = new THREE.Vector3();
    ray.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), camera);
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, top ? 1 : 0, top ? 0 : 1), 0), at);
    return top ? { x: at.x * 1000, z: at.z * 1000 } : { x: at.x * 1000, y: at.y * 1000 };
  };
  return null;
}

function Part({ ps, k, open, explode, selected, onSelect, onMove, view, depth }: { ps: Panel[]; k: Config; open: boolean; explode: number; view: string; depth: boolean } & Edit) {
  const get = useThree(v => v.get);
  const grab = useRef<{ dx: number; dv: number; floor: boolean } | null>(null);
  const extra = k.extras?.find(x => x.id === ps[0].extra);
  const hit = (e: ThreeEvent<PointerEvent>, floor: boolean) => e.ray.intersectPlane(floor
    ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -((extra?.y ?? 0) + k.lift) / 1000)
    : new THREE.Plane(new THREE.Vector3(0, 0, 1), -(extra?.z ?? 0) / 1000), new THREE.Vector3());
  const stop = () => { grab.current = null; const c = get().controls as unknown as { enabled: boolean } | null; if (c) c.enabled = true; };
  const drag = extra && {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation(); onSelect(extra.id); const floor = view === "ust" || depth || e.nativeEvent.shiftKey, at = hit(e, floor); if (!at) return;
      grab.current = { floor, dx: extra.x - at.x * 1000, dv: floor ? extra.z - at.z * 1000 : extra.y - at.y * 1000 };
      const c = get().controls as unknown as { enabled: boolean } | null; if (c) c.enabled = false;
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const g = grab.current, at = g && hit(e, g.floor); if (!g || !at) return;
      const v = (g.floor ? at.z : at.y) * 1000 + g.dv;
      onMove(extra.id, at.x * 1000 + g.dx, Math.max(-5000, Math.min(5000, v)), g.floor);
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
          <mesh key={i} rotation={[0, ((p.rot ?? 0) * Math.PI) / 180, 0]} position={at.map(v => v * S) as [number, number, number]}>
            {p.shape === "disc" ? <cylinderGeometry args={[p.size[0] * S / 2, p.size[0] * S / 2, p.size[2] * S, 40]} onUpdate={g => { if (!g.userData.r) { g.rotateX(Math.PI / 2); g.userData.r = true; } }} />
              : p.shape === "cyl" ? <cylinderGeometry args={[p.size[0] * S / 2, p.size[0] * S / 2, p.size[1] * S, 40]} />
              : p.shape === "rod" ? <cylinderGeometry args={[p.size[1] * S / 2, p.size[1] * S / 2, p.size[0] * S, 20]} onUpdate={g => { if (!g.userData.r) { g.rotateZ(Math.PI / 2); g.userData.r = true; } }} />
              : p.name === "Düğme kulp" ? <sphereGeometry args={[p.size[0] * S / 2, 20, 14]} />
              : <boxGeometry args={p.size.map(v => v * S) as [number, number, number]} />}
            <meshStandardMaterial key={`${p.mat}-${p.color}-${k.front}-${k.body}`} polygonOffset polygonOffsetFactor={p.extra ? -1 : i % 3} polygonOffsetUnits={1}
              map={!p.color && MATERIALS[p.mat === "front" ? k.front : MATERIALS[p.mat] ? p.mat : k.body].wood ? wood(MATERIALS[p.mat === "front" ? k.front : MATERIALS[p.mat] ? p.mat : k.body].color) : null}
              color={p.color ?? (MATERIALS[p.mat === "front" ? k.front : MATERIALS[p.mat] ? p.mat : k.body].wood ? "#ffffff" : MATERIALS[p.mat === "front" ? k.front : MATERIALS[p.mat] ? p.mat : k.body].color)}
              roughness={["metal", "pirinc", "ayna", "cam", "fume", "inoks", "ekran", "seramik"].includes(p.mat) ? 0.15 : 0.65} metalness={["metal", "pirinc", "ayna", "inoks"].includes(p.mat) ? 0.6 : 0}
              transparent={p.mat === "cam" || p.mat === "fume"} opacity={p.mat === "cam" ? 0.35 : p.mat === "fume" ? 0.6 : 1} emissive={p.mat === "led" ? "#ffd36b" : "#000000"} />
            <Edges color={extra && selected === extra.id ? "#f2b705" : "#2b211b"} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Scene(props: { panels: Panel[]; k: Config; open: boolean; explode: number; picker: MutableRefObject<Picker | null>; dark: boolean; view: string; depth: boolean; wall: string; sizes: boolean; onClear: () => void } & Edit) {
  const groups = new Map<string, Panel[]>();
  props.panels.forEach((p, i) => { const id = p.group ?? `s${i}`; groups.set(id, [...(groups.get(id) ?? []), p]); });
  return (
    <Canvas onPointerMissed={props.onClear} gl={{ preserveDrawingBuffer: true }} camera={{ position: [2.4, 1.8, 3.4], fov: 40 }}>
      <color attach="background" args={[props.dark ? "#101715" : "#dfe5df"]} />
      <hemisphereLight intensity={1.1} groundColor="#8a7a68" />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <View view={props.view} k={props.k} />
      <Drop picker={props.picker} top={props.view === "ust"} />
      <Bounds key={props.k.name} fit clip observe margin={1.25}>
        <group><mesh visible={false} position={[0, (props.k.lift + props.k.h / 2) / 1000, 0]}><boxGeometry args={[props.k.w / 1000, props.k.h / 1000, props.k.d / 1000]} /></mesh>{[...groups].map(([id, ps]) => <Part key={id} ps={ps} {...props} />)}</group>
      </Bounds>
      <Grid position={[0, -0.004, 0]} infiniteGrid cellSize={0.1} sectionSize={1} cellColor="#b9c4bb" sectionColor="#8fa095" fadeDistance={12} />
      <ContactShadows position={[0, -0.002, 0]} opacity={0.4} scale={8} blur={2} />
      {props.wall && <mesh position={[0, 1.5, -props.k.d / 2000 - 0.03]}><planeGeometry args={[Math.max(4, props.k.w / 1000 + 1.5), 3]} /><meshStandardMaterial color={props.wall} /></mesh>}
      {props.sizes && ([[0, props.k.lift + props.k.h + 120, props.k.w], [props.k.w / 2 + 180, props.k.lift + props.k.h / 2, props.k.h]] as const).map(([x, y, v], i) =>
        <Html key={i} zIndexRange={[10, 0]} center position={[x / 1000, y / 1000, props.k.d / 2000]}><span className="whitespace-nowrap rounded bg-ceviz px-2 py-1 text-xs text-white">{i ? "Yükseklik" : "Genişlik"} {v / 10} cm</span></Html>)}
      <OrbitControls makeDefault enableRotate={props.view === "serbest"} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
