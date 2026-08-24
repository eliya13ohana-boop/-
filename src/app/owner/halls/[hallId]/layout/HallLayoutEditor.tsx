"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import {
  ChevronDown,
  Compass,
  Footprints,
  Lock,
  RotateCcw,
  RotateCw,
  Trash2,
  Unlock,
  View,
} from "lucide-react";
import {
  CATALOG,
  CATALOG_CATEGORIES,
  getCatalogItem,
  type CatalogItem,
} from "@/lib/hallCatalog";
import {
  addHallObject,
  deleteHallObject,
  updateHallObjectTransform,
  updateHallRoomSize,
} from "@/app/owner/layoutActions";

type PlacedObject = { id: string; type: string; x: number; z: number; rotation: number };

const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ACCENT = "#8c4a56";

/**
 * Small top-down SVG preview shown in the catalog menu — deliberately drawn
 * to match each object's actual top-down 3D silhouette (see ObjectMesh),
 * so the icon in the list is a true preview of what you'll place, not just
 * a generic placeholder.
 */
function CatalogIcon({ item }: { item: CatalogItem }) {
  const STROKE = "#00000030";
  const aspect = item.footprint.width / item.footprint.depth;
  const rx = aspect >= 1 ? 10 : Math.max(5, 10 * aspect);
  const ry = aspect <= 1 ? 10 : Math.max(5, 10 / aspect);

  let inner: React.ReactNode;
  switch (item.kind) {
    case "table-round":
    case "table-round-real":
    case "table-oval":
      inner = <ellipse cx="13" cy="13" rx={rx} ry={ry} fill={item.color} stroke={STROKE} />;
      break;
    case "table-rect":
    case "table-rect-real":
      inner = (
        <rect
          x={13 - rx}
          y={13 - ry}
          width={rx * 2}
          height={ry * 2}
          rx="2"
          fill={item.color}
          stroke={STROKE}
        />
      );
      break;
    case "chair":
    case "chair-real":
      inner = (
        <g stroke={STROKE}>
          <rect x="6" y="9" width="14" height="11" rx="2" fill={item.color} />
          <rect x="6" y="4" width="14" height="6" rx="1.5" fill={item.color} opacity={0.6} />
        </g>
      );
      break;
    case "piano-grand":
      inner = (
        <path
          d="M 6 5 H 15 A 8 8 0 0 1 15 21 H 6 Z"
          fill={item.color}
          stroke={STROKE}
        />
      );
      break;
    case "piano-upright":
      inner = <rect x="4" y="8" width="18" height="10" rx="1.5" fill={item.color} stroke={STROKE} />;
      break;
    case "stage":
    case "booth":
    case "bar":
    case "screen":
      inner = <rect x="3" y="7" width="20" height="12" rx="2" fill={item.color} stroke={STROKE} />;
      break;
    case "chuppah":
      inner = (
        <g stroke={item.color} strokeWidth="2" fill="none">
          <rect x="5" y="5" width="16" height="16" strokeDasharray="0" />
          {[
            [5, 5],
            [21, 5],
            [5, 21],
            [21, 21],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2" fill={item.color} stroke="none" />
          ))}
        </g>
      );
      break;
    case "grass":
    case "dancefloor":
    case "runner":
      inner = (
        <rect
          x={13 - rx}
          y={13 - ry}
          width={rx * 2}
          height={ry * 2}
          fill={item.color}
          stroke={STROKE}
        />
      );
      break;
    case "tree":
    case "tree-real":
      inner = (
        <g>
          <circle cx="13" cy="13" r="9" fill={item.color} stroke={STROKE} />
          <circle cx="13" cy="13" r="2.5" fill="#5b4636" />
        </g>
      );
      break;
    case "arch":
      inner = (
        <g stroke={item.color} fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M 4 22 A 9 9 0 0 1 22 22" />
        </g>
      );
      break;
    case "sofa":
    case "sofa-real":
      inner = (
        <g stroke={STROKE}>
          <rect x="4" y="10" width="18" height="9" rx="2" fill={item.color} />
          <rect x="4" y="5" width="18" height="6" rx="1.5" fill={item.color} opacity={0.6} />
        </g>
      );
      break;
    default:
      inner = <rect x="4" y="4" width="18" height="18" rx="2" fill={item.color} stroke={STROKE} />;
  }

  return (
    <svg width="22" height="22" viewBox="0 0 26 26" className="shrink-0">
      <rect x="0.5" y="0.5" width="25" height="25" rx="5" fill="#f8f6f2" stroke="#e5decf" />
      {inner}
    </svg>
  );
}

// Real scanned CC0 models (Poly Haven) for the two most common objects —
// everything else stays as a stylized primitive shape.
const REAL_TABLE_PATH = "/models/round-table/model.gltf";
const REAL_TABLE_DIAMETER = 1.4; // meters, as scanned
const REAL_CHAIR_PATH = "/models/dining-chair/model.gltf";
const REAL_CHAIR_WIDTH = 0.434; // meters, as scanned

function RealWoodTable({ item }: { item: CatalogItem }) {
  const { scene } = useGLTF(REAL_TABLE_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const scale = item.footprint.width / REAL_TABLE_DIAMETER;
  return <primitive object={cloned} scale={scale} />;
}
useGLTF.preload(REAL_TABLE_PATH);

function RealChair({ item }: { item: CatalogItem }) {
  const { scene } = useGLTF(REAL_CHAIR_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const scale = item.footprint.width / REAL_CHAIR_WIDTH;
  return <primitive object={cloned} scale={scale} rotation={[0, Math.PI, 0]} />;
}
useGLTF.preload(REAL_CHAIR_PATH);

const REAL_RECT_TABLE_PATH = "/models/rect-table/model.gltf";
const REAL_RECT_TABLE_WIDTH = 1.134; // meters, as scanned
const REAL_SOFA_PATH = "/models/sofa/model.gltf";
const REAL_SOFA_WIDTH = 1.807; // meters, as scanned
const REAL_PLANT_PATH = "/models/plant/model.gltf";
const REAL_PLANT_WIDTH = 0.729; // meters, as scanned

function RealRectTable({ item }: { item: CatalogItem }) {
  const { scene } = useGLTF(REAL_RECT_TABLE_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const scale = item.footprint.width / REAL_RECT_TABLE_WIDTH;
  return <primitive object={cloned} scale={scale} />;
}
useGLTF.preload(REAL_RECT_TABLE_PATH);

function RealSofa({ item }: { item: CatalogItem }) {
  const { scene } = useGLTF(REAL_SOFA_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const scale = item.footprint.width / REAL_SOFA_WIDTH;
  return <primitive object={cloned} scale={scale} />;
}
useGLTF.preload(REAL_SOFA_PATH);

function RealPlant({ item }: { item: CatalogItem }) {
  const { scene } = useGLTF(REAL_PLANT_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const scale = item.footprint.width / REAL_PLANT_WIDTH;
  return <primitive object={cloned} scale={scale} />;
}
useGLTF.preload(REAL_PLANT_PATH);

function ObjectMesh({ item }: { item: CatalogItem }) {
  const rx = item.footprint.width / 2;
  const rz = item.footprint.depth / 2;

  switch (item.kind) {
    case "table-round-real":
      return (
        <Suspense
          fallback={
            <mesh position={[0, 0.72, 0]} scale={[rx, 1, rz]}>
              <cylinderGeometry args={[1, 1, 0.06, 40]} />
              <meshStandardMaterial color={item.color} roughness={0.6} />
            </mesh>
          }
        >
          <RealWoodTable item={item} />
        </Suspense>
      );
    case "chair-real":
      return (
        <Suspense
          fallback={
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[0.4, 0.5, 0.4]} />
              <meshStandardMaterial color={item.color} roughness={0.5} />
            </mesh>
          }
        >
          <RealChair item={item} />
        </Suspense>
      );
    case "table-rect-real":
      return (
        <Suspense
          fallback={
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[item.footprint.width, 0.06, item.footprint.depth]} />
              <meshStandardMaterial color={item.color} roughness={0.6} />
            </mesh>
          }
        >
          <RealRectTable item={item} />
        </Suspense>
      );
    case "sofa-real":
      return (
        <Suspense
          fallback={
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[item.footprint.width, 0.5, item.footprint.depth]} />
              <meshStandardMaterial color={item.color} roughness={0.8} />
            </mesh>
          }
        >
          <RealSofa item={item} />
        </Suspense>
      );
    case "tree-real":
      return (
        <Suspense
          fallback={
            <mesh position={[0, 0.5, 0]}>
              <sphereGeometry args={[0.5, 16, 16]} />
              <meshStandardMaterial color={item.color} roughness={0.8} />
            </mesh>
          }
        >
          <RealPlant item={item} />
        </Suspense>
      );
    case "table-round":
    case "table-oval":
      return (
        <group>
          <mesh position={[0, 0.72, 0]} scale={[rx, 1, rz]}>
            <cylinderGeometry args={[1, 1, 0.06, 40]} />
            <meshStandardMaterial color={item.color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.72, 16]} />
            <meshStandardMaterial color="#3a3229" />
          </mesh>
        </group>
      );
    case "table-rect":
      return (
        <group>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[item.footprint.width, 0.06, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.08, 0.72, 0.08]} />
            <meshStandardMaterial color="#3a3229" />
          </mesh>
        </group>
      );
    case "chair":
      return (
        <group>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.4, 0.06, 0.4]} />
            <meshStandardMaterial color={item.color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.68, -0.18]}>
            <boxGeometry args={[0.4, 0.5, 0.06]} />
            <meshStandardMaterial color={item.color} roughness={0.5} />
          </mesh>
        </group>
      );
    case "stage":
      return (
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[item.footprint.width, 0.4, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} roughness={0.8} />
        </mesh>
      );
    case "booth":
      return (
        <group>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[item.footprint.width, 1, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.4} metalness={0.2} />
          </mesh>
        </group>
      );
    case "piano-grand": {
      // Grand-piano silhouette from primitives that are known to render
      // correctly: a straight "keyboard" box for the front, and a scaled
      // sphere (same trick as the round tables) for the tapering curved
      // tail, centered exactly at the seam so the widths match up exactly
      // and it smoothly narrows to a point at the back — reads clearly as
      // a piano from a top-down view, unlike a plain box.
      const w = item.footprint.width;
      const d = item.footprint.depth;
      const bodyH = 0.5;
      const straightDepth = d * 0.42;
      const seamZ = d / 2 - straightDepth;
      const tailRadiusZ = d - straightDepth;
      return (
        <group>
          <mesh position={[0, bodyH / 2 + 0.1, d / 2 - straightDepth / 2]}>
            <boxGeometry args={[w, bodyH, straightDepth]} />
            <meshStandardMaterial color={item.color} roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh position={[0, bodyH / 2 + 0.1, seamZ]} scale={[w / 2, bodyH / 2, tailRadiusZ]}>
            <sphereGeometry args={[1, 28, 16]} />
            <meshStandardMaterial color={item.color} roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh position={[0, bodyH + 0.28, d * 0.2]} rotation={[-0.32, 0, 0]}>
            <boxGeometry args={[w * 0.6, 0.03, d * 0.4]} />
            <meshStandardMaterial color="#2b2b2b" roughness={0.15} metalness={0.5} />
          </mesh>
          <mesh position={[0, bodyH - 0.08, d / 2 + 0.02]}>
            <boxGeometry args={[w * 0.55, 0.05, 0.1]} />
            <meshStandardMaterial color="#f5f1ea" />
          </mesh>
          {[-w * 0.35, w * 0.35, 0].map((lx, i) => (
            <mesh key={i} position={[lx, 0.05, i === 2 ? -d * 0.4 : d * 0.42]}>
              <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          ))}
        </group>
      );
    }
    case "piano-upright":
      return (
        <group>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[item.footprint.width, 1.2, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.55, item.footprint.depth / 2 + 0.02]}>
            <boxGeometry args={[item.footprint.width * 0.85, 0.15, 0.05]} />
            <meshStandardMaterial color="#f5f1ea" />
          </mesh>
        </group>
      );
    case "bar":
      return (
        <group>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[item.footprint.width, 1, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <boxGeometry args={[item.footprint.width * 1.02, 0.05, item.footprint.depth * 1.1]} />
            <meshStandardMaterial color="#c9a35a" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      );
    case "chuppah": {
      const poleH = 2.4;
      const corners: [number, number][] = [
        [rx, rz],
        [-rx, rz],
        [rx, -rz],
        [-rx, -rz],
      ];
      return (
        <group>
          {corners.map(([px, pz], i) => (
            <mesh key={i} position={[px, poleH / 2, pz]}>
              <cylinderGeometry args={[0.05, 0.05, poleH, 10]} />
              <meshStandardMaterial color="#d9cdb8" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, poleH, 0]}>
            <boxGeometry args={[item.footprint.width, 0.06, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    }
    case "grass":
      return (
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[item.footprint.width, 0.04, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} roughness={0.9} />
        </mesh>
      );
    case "tree":
      return (
        <group>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 1, 10]} />
            <meshStandardMaterial color="#5b4636" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshStandardMaterial color={item.color} roughness={0.8} />
          </mesh>
        </group>
      );
    case "arch":
      return (
        <group>
          <mesh position={[-rx, 0.9, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.8, 10]} />
            <meshStandardMaterial color="#d9cdb8" />
          </mesh>
          <mesh position={[rx, 0.9, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.8, 10]} />
            <meshStandardMaterial color="#d9cdb8" />
          </mesh>
          <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[rx, 0.07, 8, 24, Math.PI]} />
            <meshStandardMaterial color={item.color} roughness={0.6} />
          </mesh>
        </group>
      );
    case "runner":
      return (
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[item.footprint.width, 0.02, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} roughness={0.9} />
        </mesh>
      );
    case "dancefloor":
      return (
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[item.footprint.width, 0.04, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} roughness={0.2} metalness={0.3} />
        </mesh>
      );
    case "sofa":
      return (
        <group>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[item.footprint.width, 0.5, item.footprint.depth]} />
            <meshStandardMaterial color={item.color} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.55, -item.footprint.depth / 2 + 0.08]}>
            <boxGeometry args={[item.footprint.width, 0.5, 0.16]} />
            <meshStandardMaterial color={item.color} roughness={0.8} />
          </mesh>
        </group>
      );
    case "screen":
      return (
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[item.footprint.width, 1.4, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} roughness={0.3} emissive="#2a3a55" emissiveIntensity={0.3} />
        </mesh>
      );
    default:
      return (
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[item.footprint.width, 0.8, item.footprint.depth]} />
          <meshStandardMaterial color={item.color} />
        </mesh>
      );
  }
}

function PlacedObjectGroup({
  obj,
  selected,
  interactive,
  roomWidth,
  roomDepth,
  onSelect,
  onDragEnd,
}: {
  obj: PlacedObject;
  selected: boolean;
  interactive: boolean;
  roomWidth: number;
  roomDepth: number;
  onSelect: (id: string) => void;
  onDragEnd: (id: string, x: number, z: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const { camera, gl } = useThree();
  const controls = useThree((state) => state.controls) as { enabled: boolean } | null;
  const item = getCatalogItem(obj.type);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(obj.x, 0, obj.z);
      groupRef.current.rotation.y = (obj.rotation * Math.PI) / 180;
    }
  }, [obj.x, obj.z, obj.rotation]);

  if (!item) return null;

  const handleMove = (e: PointerEvent) => {
    if (!draggingRef.current || !groupRef.current) return;
    const rect = gl.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    const point = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(GROUND_PLANE, point)) {
      const hw = roomWidth / 2 - item.footprint.width / 2;
      const hd = roomDepth / 2 - item.footprint.depth / 2;
      groupRef.current.position.x = Math.min(hw, Math.max(-hw, point.x));
      groupRef.current.position.z = Math.min(hd, Math.max(-hd, point.z));
    }
  };

  // OrbitControls (accessed via useThree's `controls`) is a live three.js
  // instance meant to be toggled imperatively — disabling it while dragging
  // an object stops it from also rotating the camera on the same pointer drag.
  /* eslint-disable react-hooks/immutability */
  const handleUp = () => {
    draggingRef.current = false;
    if (controls) controls.enabled = true;
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("pointerup", handleUp);
    if (groupRef.current) {
      onDragEnd(obj.id, groupRef.current.position.x, groupRef.current.position.z);
    }
  };

  const handleDown = (e: { stopPropagation: () => void }) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelect(obj.id);
    draggingRef.current = true;
    if (controls) controls.enabled = false;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };
  /* eslint-enable react-hooks/immutability */

  const ringRadius = Math.max(item.footprint.width, item.footprint.depth) / 2;

  /* eslint-disable react-hooks/immutability -- handleDown toggles OrbitControls.enabled, the documented way to pause it during a drag */
  return (
    <group
      ref={groupRef}
      onPointerDown={handleDown}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelect(obj.id);
      }}
    >
      {/* Generous invisible hit-target: real visible geometry (thin table legs,
          chair backs, etc.) is often too thin to reliably click/drag, which
          made the click "miss" and fall through to OrbitControls instead. */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[item.footprint.width + 0.3, 2, item.footprint.depth + 0.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <ObjectMesh item={item} />
      {selected && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringRadius * 0.55, ringRadius * 0.7, 32]} />
          <meshBasicMaterial color={ACCENT} transparent opacity={0.65} />
        </mesh>
      )}
    </group>
  );
  /* eslint-enable react-hooks/immutability */
}

function Floor({ width, depth }: { width: number; depth: number }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#efe8db" roughness={0.95} />
      </mesh>
      <gridHelper args={[Math.max(width, depth) + 2, Math.max(width, depth) + 2, "#c9bda6", "#ddd3c1"]} />
    </group>
  );
}

const WALK_SPEED = 4.5;
const EYE_HEIGHT = 1.7;

function WalkController({ roomWidth, roomDepth }: { roomWidth: number; roomDepth: number }) {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(Math.PI);
  const pitchRef = useRef(0);
  const lookingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    camera.position.set(0, EYE_HEIGHT, roomDepth / 2 - 1);
    yawRef.current = 0;
    pitchRef.current = 0;

    // Use e.code (physical key position) rather than e.key so WASD works
    // under non-Latin keyboard layouts (e.g. Hebrew), where e.key would
    // report the mapped character instead of the physical W/A/S/D key.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code) keysRef.current.add(e.code.toLowerCase());
      if (e.key) keysRef.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code) keysRef.current.delete(e.code.toLowerCase());
      if (e.key) keysRef.current.delete(e.key.toLowerCase());
    };
    const el = gl.domElement;
    const onDown = (e: PointerEvent) => {
      lookingRef.current = true;
      lastRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!lookingRef.current) return;
      const dx = e.clientX - lastRef.current.x;
      const dy = e.clientY - lastRef.current.y;
      lastRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.004;
      pitchRef.current = Math.min(1.2, Math.max(-1.2, pitchRef.current - dy * 0.004));
    };
    const onUp = () => {
      lookingRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomWidth, roomDepth]);

  // react-three-fiber's documented pattern: mutate the Object3D imperatively
  // inside useFrame every tick, rather than routing camera pose through React state.
  /* eslint-disable react-hooks/immutability */
  useFrame((_, delta) => {
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();

    const keys = keysRef.current;
    const move = new THREE.Vector3();
    if (keys.has("keyw") || keys.has("w") || keys.has("arrowup")) move.add(dir);
    if (keys.has("keys") || keys.has("s") || keys.has("arrowdown")) move.sub(dir);
    if (keys.has("keyd") || keys.has("d") || keys.has("arrowright")) move.add(right);
    if (keys.has("keya") || keys.has("a") || keys.has("arrowleft")) move.sub(right);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(WALK_SPEED * delta);
      camera.position.add(move);
    }

    const margin = 0.5;
    camera.position.x = Math.min(roomWidth / 2 - margin, Math.max(-roomWidth / 2 + margin, camera.position.x));
    camera.position.z = Math.min(roomDepth / 2 - margin, Math.max(-roomDepth / 2 + margin, camera.position.z));
    camera.position.y = EYE_HEIGHT;
  });
  /* eslint-enable react-hooks/immutability */

  return null;
}

type ViewCommand = { type: "iso" | "top"; token: number };

function SceneCamera({
  walkMode,
  roomWidth,
  roomDepth,
  viewCommand,
}: {
  walkMode: boolean;
  roomWidth: number;
  roomDepth: number;
  viewCommand: ViewCommand;
}) {
  const { camera } = useThree();
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3; update: () => void } | null;
  const appliedTokenRef = useRef(-1);
  const wasWalkingRef = useRef(walkMode);

  useEffect(() => {
    // Re-frame once when coming back from walk mode, instead of leaving the
    // camera wherever the eye-level walk happened to end.
    if (wasWalkingRef.current && !walkMode) appliedTokenRef.current = -1;
    wasWalkingRef.current = walkMode;
  }, [walkMode]);

  // OrbitControls recomputes camera.position from its own internal spherical
  // state every frame, so a plain camera.position.set() in an effect gets
  // silently overwritten. Repositioning must go through controls.update().
  useFrame(() => {
    if (walkMode || !controls || appliedTokenRef.current === viewCommand.token) return;
    const dist = Math.max(roomWidth, roomDepth) * 0.9;
    if (viewCommand.type === "top") {
      camera.position.set(0, dist * 1.1, 0.01);
    } else {
      camera.position.set(0, dist * 0.65, dist * 0.8);
    }
    controls.target.set(0, 0, 0);
    controls.update();
    appliedTokenRef.current = viewCommand.token;
  });

  return null;
}

export function HallLayoutEditor({
  hallId,
  roomWidth,
  roomDepth,
  initialObjects,
}: {
  hallId: string;
  roomWidth: number;
  roomDepth: number;
  initialObjects: PlacedObject[];
}) {
  const [objects, setObjects] = useState<PlacedObject[]>(initialObjects);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [walkMode, setWalkMode] = useState(false);
  const [pendingType, setPendingType] = useState<string | null>(null);
  const [cameraLocked, setCameraLocked] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [viewCommand, setViewCommand] = useState<ViewCommand>({ type: "iso", token: 0 });

  function requestView(type: "iso" | "top") {
    setViewCommand((prev) => ({ type, token: prev.token + 1 }));
  }

  const initialSignature = initialObjects.map((o) => o.id).join(",");
  const [syncedSignature, setSyncedSignature] = useState(initialSignature);
  if (initialSignature !== syncedSignature) {
    setSyncedSignature(initialSignature);
    setObjects(initialObjects);
  }

  const selected = useMemo(() => objects.find((o) => o.id === selectedId) ?? null, [objects, selectedId]);
  const selectedItem = selected ? getCatalogItem(selected.type) : null;

  async function handleAdd(type: string) {
    setPendingType(type);
    try {
      const created = await addHallObject(hallId, type);
      setObjects((prev) => [...prev, { id: created.id, type: created.type, x: created.x, z: created.z, rotation: created.rotation }]);
      setSelectedId(created.id);
    } finally {
      setPendingType(null);
    }
  }

  function handleDragEnd(id: string, x: number, z: number) {
    setObjects((prev) => prev.map((o) => (o.id === id ? { ...o, x, z } : o)));
    const obj = objects.find((o) => o.id === id);
    void updateHallObjectTransform(hallId, id, x, z, obj?.rotation ?? 0);
  }

  function handleRotate(delta: number) {
    if (!selected) return;
    const rotation = (selected.rotation + delta + 360) % 360;
    setObjects((prev) => prev.map((o) => (o.id === selected.id ? { ...o, rotation } : o)));
    void updateHallObjectTransform(hallId, selected.id, selected.x, selected.z, rotation);
  }

  async function handleDelete() {
    if (!selected) return;
    const id = selected.id;
    setObjects((prev) => prev.filter((o) => o.id !== id));
    setSelectedId(null);
    await deleteHallObject(hallId, id);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <button
          onClick={() => setPanelOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium px-3 py-1.5 hover:bg-slate-50 transition"
        >
          <ChevronDown
            size={14}
            className={`transition-transform ${panelOpen ? "" : "-rotate-90"}`}
          />
          {panelOpen ? "הסתרת הפיצ'רים" : "הצגת הפיצ'רים"}
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {!walkMode && (
            <>
              <button
                onClick={() => requestView("iso")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium px-3 py-1.5 hover:bg-slate-50 transition"
              >
                <View size={14} /> תצוגה בזווית
              </button>
              <button
                onClick={() => requestView("top")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium px-3 py-1.5 hover:bg-slate-50 transition"
              >
                <Compass size={14} /> תצוגה מלמעלה
              </button>
              <button
                onClick={() => setCameraLocked((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium px-3 py-1.5 transition ${
                  cameraLocked
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {cameraLocked ? <Lock size={14} /> : <Unlock size={14} />}
                {cameraLocked ? "מצלמה נעולה" : "נעילת מצלמה"}
              </button>
            </>
          )}
          <button
            onClick={() => {
              setWalkMode((v) => !v);
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium px-3 py-1.5 hover:bg-slate-50 transition"
          >
            {walkMode ? <Compass size={14} /> : <Footprints size={14} />}
            {walkMode ? "מצב תצפית" : "מצב הליכה באולם"}
          </button>
        </div>
      </div>

      <div
        className="relative rounded-2xl overflow-hidden border border-slate-200"
        style={{ height: "min(78vh, 820px)", minHeight: 520 }}
      >
        <Canvas
          frameloop="always"
          camera={{
            position: [0, Math.max(roomWidth, roomDepth) * 0.585, Math.max(roomWidth, roomDepth) * 0.72],
            fov: 50,
          }}
        >
          <color attach="background" args={["#dfe7ec"]} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[10, 15, 8]} intensity={0.9} />
          <directionalLight position={[-8, 10, -6]} intensity={0.35} />
          <Floor width={roomWidth} depth={roomDepth} />
          {objects.map((obj) => (
            <PlacedObjectGroup
              key={obj.id}
              obj={obj}
              selected={obj.id === selectedId}
              interactive={!walkMode}
              roomWidth={roomWidth}
              roomDepth={roomDepth}
              onSelect={setSelectedId}
              onDragEnd={handleDragEnd}
            />
          ))}
          <SceneCamera walkMode={walkMode} roomWidth={roomWidth} roomDepth={roomDepth} viewCommand={viewCommand} />
          {walkMode ? (
            <WalkController roomWidth={roomWidth} roomDepth={roomDepth} />
          ) : (
            <OrbitControls
              makeDefault
              enabled={!cameraLocked}
              enableDamping
              maxPolarAngle={Math.PI / 2.02}
            />
          )}
        </Canvas>

        {panelOpen && (
          <div className="absolute top-3 right-3 w-64 max-h-[calc(100%-1.5rem)] flex flex-col gap-3 overflow-y-auto">
            <form
              action={updateHallRoomSize.bind(null, hallId)}
              className="bg-white/95 backdrop-blur rounded-2xl border border-slate-200 shadow-lg p-4 flex flex-col gap-2 shrink-0"
            >
              <p className="text-xs font-semibold text-slate-600">מידות האולם (מטרים)</p>
              <div className="flex gap-2">
                <input
                  name="roomWidth"
                  type="number"
                  min={3}
                  max={60}
                  step={0.5}
                  defaultValue={roomWidth}
                  aria-label="רוחב"
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                />
                <input
                  name="roomDepth"
                  type="number"
                  min={3}
                  max={60}
                  step={0.5}
                  defaultValue={roomDepth}
                  aria-label="עומק"
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                />
              </div>
              <button className="rounded-lg bg-slate-100 text-slate-700 text-xs font-medium py-1.5 hover:bg-slate-200 transition">
                עדכון מידות
              </button>
            </form>

            {selectedItem && (
              <div className="bg-white/95 backdrop-blur rounded-2xl border border-indigo-200 shadow-lg p-4 flex flex-col gap-2 shrink-0">
                <p className="text-xs font-semibold text-slate-900">{selectedItem.nameHe}</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRotate(-15)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-100 text-slate-700 text-xs py-1.5 hover:bg-slate-200"
                  >
                    <RotateCcw size={14} /> סיבוב
                  </button>
                  <button
                    onClick={() => handleRotate(15)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-100 text-slate-700 text-xs py-1.5 hover:bg-slate-200"
                  >
                    <RotateCw size={14} /> סיבוב
                  </button>
                </div>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium py-1.5 hover:bg-rose-100"
                >
                  <Trash2 size={14} /> הסרה
                </button>
              </div>
            )}

            <div className="bg-white/95 backdrop-blur rounded-2xl border border-slate-200 shadow-lg flex flex-col divide-y divide-slate-100 overflow-hidden shrink-0">
              {CATALOG_CATEGORIES.map((cat) => (
                <details key={cat} className="group">
                  <summary className="px-4 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none list-none hover:bg-slate-50">
                    {cat}
                  </summary>
                  <div className="px-3 pb-3 flex flex-wrap gap-1.5">
                    {CATALOG.filter((c) => c.category === cat).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => handleAdd(c.id)}
                        disabled={pendingType === c.id}
                        className="flex items-center gap-1.5 text-xs rounded-lg border border-slate-200 pr-1 pl-2.5 py-1 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50 transition"
                      >
                        <CatalogIcon item={c} />
                        {c.nameHe}
                      </button>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        {walkMode
          ? "גרירה עם העכבר = הסתכלות סביב, WASD או חצים = הליכה באולם."
          : cameraLocked
            ? "המצלמה נעולה — גרירה תזיז רק אובייקטים, לא את התצוגה. לחצו על \"מצלמה נעולה\" כדי לשחרר."
            : "גרירה = סיבוב מצלמה, גלגלת = זום. לחיצה על אובייקט מסמנת אותו לעריכה, וגרירה מזיזה אותו."}
      </p>
    </div>
  );
}
