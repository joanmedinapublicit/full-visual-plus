// The tape measure in 3D, 1 unit = 1 cm, at the proportions of a 5 m tape. The blade lies along +x from its end
// (x = 0 of the blade) into the case; it is 2.5 cm wide, cupped across its width like a real blade and flat under the
// hook. The hook is a steel plate riveted on top and bent down into a lip. Its rivets are fixed to the blade and pass
// through slots one hook-thickness long, so the hook slides by exactly its own thickness: s = 0 pushed in (the lip
// touches the blade's end), s = T pulled out. The printed marks are set back by T, so zero is the lip's outer face
// when pushed in and its inner face when pulled out, and the blade's first centimetre is short by T.
// Also here: the pine board, the concrete wall and the glass plane that shows where zero is.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { C, mixHex, rnd } from "./kit";

export const T = 0.24; // hook thickness (and its travel), a little thicker than life so its travel reads
export const BW = 2.5; // blade width
export const HW = 1.36; // half the hook's width (a little wider than the blade)
export const PL = 2.25; // hook plate length along the blade
export const LIP_BOT = -1.25; // how far the lip reaches below the blade
export const PLATE_Y = 0.02; // the plate sits on the blade
export const TOP = PLATE_Y + T; // top of the plate
const L = 16; // blade length drawn (the rest is inside the case)
export const CASE_X = 8.5; // the case's front face, from the blade's end
const SAG = 0.12; // how deep the blade is cupped
const RIVETS: [number, number][] = [
  [0.8, 0.66],
  [0.8, -0.66],
  [1.62, 0],
];

/** the light the reference reels are lit with: a soft room for reflections, a key from above */
export const Studio: React.FC = () => {
  const gl = useThree((x) => x.gl);
  const scene = useThree((x) => x.scene);
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl, scene]);
  return null;
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}
function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

/** the blade's print: millimetres on both edges, every centimetre numbered, every ten in red, as on a metric tape */
function bladeTexture() {
  const PX = 180; // pixels a centimetre
  const [c, g] = canvas(Math.round(L * PX), Math.round(BW * PX));
  const h = c.height;
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#E9B714");
  grad.addColorStop(0.12, "#F7CB2A");
  grad.addColorStop(0.5, "#FBD43A");
  grad.addColorStop(0.88, "#F7CB2A");
  grad.addColorStop(1, "#E9B714");
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, h);
  // a faint lacquer grain so the yellow is a material, not a fill
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(120,80,0,${(0.02 + rnd(i, 1) * 0.03).toFixed(3)})`;
    g.fillRect(rnd(i, 2) * c.width, rnd(i, 3) * h, 2 + rnd(i, 4) * 26, 1);
  }
  // mark k sits at k - T from the blade's end: the hook makes up the rest of the first centimetre
  for (let mm = 0; mm <= L * 10; mm++) {
    const x = (mm / 10 - T) * PX;
    if (x < 0) continue;
    const cm = mm % 10 === 0;
    const half = mm % 5 === 0;
    const len = (cm ? 0.62 : half ? 0.42 : 0.26) * PX;
    const lw = cm ? 5 : 3.2;
    g.fillStyle = "#121212";
    g.fillRect(x - lw / 2, 0, lw, len);
    g.fillRect(x - lw / 2, h - len, lw, len);
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let k = 1; k <= L; k++) {
    const x = (k - T) * PX;
    const red = k % 10 === 0;
    g.font = `800 ${red ? 150 : 136}px Inter, Figtree, sans-serif`;
    g.fillStyle = red ? "#C8201A" : "#121212";
    g.fillText(String(k), x - (k < 10 ? 0.26 : 0.36) * PX, h * 0.53);
  }
  return tex(c);
}

/** the cupped blade: flat under the hook, curved across its width from 2.6 cm on */
function bladeGeometry() {
  const g = new THREE.PlaneGeometry(L, BW, 260, 14);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + L / 2;
    const y = p.getY(i);
    const k = Math.max(0, Math.min(1, (x - 2.6) / 3.4));
    const sag = SAG * k * k * (3 - 2 * k) * Math.pow(y / (BW / 2), 2);
    p.setXYZ(i, x, sag, -y);
  }
  g.computeVertexNormals();
  return g;
}

const stadium = (path: THREE.Path | THREE.Shape, x0: number, x1: number, y: number, r: number) => {
  path.moveTo(x0, y - r);
  path.lineTo(x1, y - r);
  path.absarc(x1, y, r, -Math.PI / 2, Math.PI / 2, false);
  path.lineTo(x0, y + r);
  path.absarc(x0, y, r, Math.PI / 2, (3 * Math.PI) / 2, false);
};
function roundedRect(s: THREE.Shape | THREE.Path, x: number, y: number, w: number, h: number, r: number | [number, number, number, number]) {
  const [bl, br, tr, tl] = typeof r === "number" ? [r, r, r, r] : r;
  s.moveTo(x + bl, y);
  s.lineTo(x + w - br, y);
  if (br) s.quadraticCurveTo(x + w, y, x + w, y + br);
  s.lineTo(x + w, y + h - tr);
  if (tr) s.quadraticCurveTo(x + w, y + h, x + w - tr, y + h);
  s.lineTo(x + tl, y + h);
  if (tl) s.quadraticCurveTo(x, y + h, x, y + h - tl);
  s.lineTo(x, y + bl);
  if (bl) s.quadraticCurveTo(x, y, x + bl, y);
}

/** the hook in its own frame: lip inner face at x = 0, outer face at x = -T, plate on top running to +x */
function hookGeometries() {
  // the plate, seen from above (x along the blade, y across it), with a slot under each rivet one travel long
  const plate = new THREE.Shape();
  roundedRect(plate, -T, -HW, PL + T, 2 * HW, [0.03, 0.42, 0.42, 0.03]);
  for (const [rx, rz] of RIVETS) {
    const hole = new THREE.Path();
    stadium(hole, rx, rx + T, rz, 0.21);
    plate.holes.push(hole);
  }
  const pg = new THREE.ExtrudeGeometry(plate, { depth: T, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 24 });
  pg.rotateX(-Math.PI / 2);
  pg.translate(0, PLATE_Y, 0);
  // the lip, seen from the front (x across the blade, y up), with its nail slot
  const lip = new THREE.Shape();
  roundedRect(lip, -HW, LIP_BOT, 2 * HW, TOP - LIP_BOT, [0.42, 0.42, 0.02, 0.02]);
  const slot = new THREE.Path();
  stadium(slot, -0.32, 0.32, LIP_BOT + 0.5, 0.12);
  lip.holes.push(slot);
  const lg = new THREE.ExtrudeGeometry(lip, { depth: T, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 24 });
  lg.rotateY(Math.PI / 2);
  lg.translate(-T, 0, 0);
  return { pg, lg };
}

export type HookLook = { red: number; glass: number };
const STEEL = "#C9CDD4";
const RED = "#E8505B";
const GLASSC = "#9FF4EC";

const HookMesh: React.FC<{ look: HookLook }> = ({ look }) => {
  const { pg, lg } = useMemo(hookGeometries, []);
  const { red, glass } = look;
  const color = mixHex(mixHex(STEEL, RED, red), GLASSC, glass);
  // a new material when it turns to glass: switching an existing one to transparent is not picked up by every render tab
  const mat = (
    <meshPhysicalMaterial
      key={glass > 0.01 ? "glass" : "solid"}
      color={color}
      metalness={0.88 * (1 - red) * (1 - glass) + 0.1 * red}
      roughness={0.3 + 0.18 * red - 0.22 * glass}
      clearcoat={0.4 * red + 0.8 * glass}
      emissive={glass > 0 ? "#2A8F87" : red > 0 ? "#5A0E14" : "#000000"}
      emissiveIntensity={0.35 * glass + 0.5 * red}
      transparent={glass > 0.01}
      opacity={1 - 0.5 * glass}
      depthWrite={glass < 0.5}
      envMapIntensity={1.15}
    />
  );
  return (
    <group>
      <mesh geometry={pg} castShadow receiveShadow>
        {mat}
      </mesh>
      <mesh geometry={lg} castShadow receiveShadow>
        {mat}
      </mesh>
    </group>
  );
};

/** the blade, its rivets and the case: one rigid thing, its end at the group's origin */
/** squash: how far pliers have crushed the rivet heads, 0..1 */
const Blade: React.FC<{ squash: number }> = ({ squash }) => {
  const geo = useMemo(bladeGeometry, []);
  const map = useMemo(bladeTexture, []);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial map={map} roughness={0.5} metalness={0} clearcoat={0.25} clearcoatRoughness={0.4} envMapIntensity={0.7} side={THREE.DoubleSide} />
      </mesh>
      {RIVETS.map(([rx, rz], i) => (
        <mesh key={i} position={[rx, TOP, rz]} scale={[1 + 0.18 * squash, 0.48 * (1 - 0.5 * squash), 1 + 0.18 * squash]} castShadow>
          <sphereGeometry args={[0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#D9AE4E" metalness={1} roughness={0.26} envMapIntensity={1.4} />
        </mesh>
      ))}
      <Case />
    </group>
  );
};

function caseGeometries() {
  // side profile of the case (x along the blade, y up), rounded, extruded across its width
  const prof = new THREE.Shape();
  roundedRect(prof, 0, -0.75, 7.0, 6.6, [0.9, 1.5, 2.0, 1.1]);
  const body = new THREE.ExtrudeGeometry(prof, { depth: 3.4, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 5, curveSegments: 16 });
  body.translate(0, 0, -1.7);
  const side = new THREE.Shape();
  roundedRect(side, 0.7, 0.05, 5.6, 5.0, [0.6, 1.1, 1.5, 0.8]);
  const panel = new THREE.ExtrudeGeometry(side, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 16 });
  const btn = new THREE.Shape();
  roundedRect(btn, -0.7, -0.32, 1.4, 0.64, 0.3);
  const button = new THREE.ExtrudeGeometry(btn, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3 });
  button.translate(0, 0, -1.1);
  return { body, panel, button };
}

function badgeTexture() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#151617";
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#B8BCC2";
  g.lineWidth = 18;
  g.beginPath();
  g.arc(256, 256, 228, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196);
    g.lineTo(256 + Math.cos(a) * (i % 5 ? 184 : 172), 256 + Math.sin(a) * (i % 5 ? 184 : 172));
    g.stroke();
  }
  g.fillStyle = "#FFFFFF";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 170px Inter, Figtree, sans-serif";
  g.fillText("5 m", 256, 262);
  return tex(c);
}
function gripTexture() {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#F2C230";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#1A1A1A";
  for (let i = 0; i < 4; i++) g.fillRect(40 + i * 50, 22, 18, 84);
  return tex(c);
}

const Case: React.FC = () => {
  const { body, panel, button } = useMemo(caseGeometries, []);
  const badge = useMemo(badgeTexture, []);
  const grip = useMemo(gripTexture, []);
  return (
    <group position={[CASE_X, 0, 0]}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial color="#17181B" roughness={0.62} metalness={0.05} envMapIntensity={0.9} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} geometry={panel} position={[0, 0, side * 1.98]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} scale={[side === 1 ? 1 : -1, 1, 1]} castShadow>
          <meshStandardMaterial color="#F2C230" roughness={0.42} metalness={0.02} />
        </mesh>
      ))}
      <mesh position={[3.5, 2.55, 2.2]}>
        <circleGeometry args={[1.55, 64]} />
        <meshStandardMaterial map={badge} roughness={0.35} metalness={0.2} />
      </mesh>
      {/* the lock button on the front, and the dark mouth the blade runs into */}
      <mesh geometry={button} position={[-0.12, 4.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial map={grip} roughness={0.5} />
      </mesh>
      <mesh position={[-0.05, 0.06, 0]}>
        <boxGeometry args={[0.2, 0.5, 2.9]} />
        <meshStandardMaterial color="#050506" roughness={0.9} />
      </mesh>
    </group>
  );
};

/** the whole tape: blade end at bx, hook pulled out by s (0..T) */
export const TapeMeasure: React.FC<{ bx: number; s: number; look: HookLook; squash?: number }> = ({ bx, s, look, squash = 0 }) => (
  <group>
    <group position={[bx, 0, 0]}>
      <Blade squash={squash} />
    </group>
    <group position={[bx - s, 0, 0]}>
      <HookMesh look={look} />
    </group>
  </group>
);

/** pine: long grain along x, end grain on the end faces */
function woodTextures() {
  const [c, g] = canvas(2048, 512);
  g.fillStyle = "#E3B97F";
  g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 46; i++) {
    const y0 = rnd(i, 1) * 512;
    const amp = 6 + rnd(i, 2) * 22;
    const w = 1 + rnd(i, 3) * 4;
    g.strokeStyle = `rgba(${150 + Math.round(rnd(i, 4) * 30)},${92 + Math.round(rnd(i, 5) * 20)},44,${(0.18 + rnd(i, 6) * 0.35).toFixed(2)})`;
    g.lineWidth = w;
    g.beginPath();
    for (let x = 0; x <= 2048; x += 16) {
      const y = y0 + Math.sin(x / (180 + rnd(i, 7) * 260) + i) * amp + Math.sin(x / 61 + i * 3) * 1.5;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(110,70,30,${(rnd(i, 8) * 0.06).toFixed(3)})`;
    g.fillRect(rnd(i, 9) * 2048, rnd(i, 10) * 512, 6 + rnd(i, 11) * 30, 1);
  }
  const [e, h] = canvas(512, 512);
  h.fillStyle = "#D9A86A";
  h.fillRect(0, 0, 512, 512);
  for (let r = 900; r > 20; r -= 22 + rnd(r, 1) * 18) {
    h.strokeStyle = `rgba(150,96,46,${(0.25 + rnd(r, 2) * 0.3).toFixed(2)})`;
    h.lineWidth = 3 + rnd(r, 3) * 5;
    h.beginPath();
    h.arc(256 + 140, 512 + 420, r, 0, Math.PI * 2);
    h.stroke();
  }
  for (let i = 0; i < 4000; i++) {
    h.fillStyle = `rgba(90,55,20,${(rnd(i, 4) * 0.1).toFixed(3)})`;
    h.fillRect(rnd(i, 5) * 512, rnd(i, 6) * 512, 2, 2);
  }
  return { side: tex(c), end: tex(e) };
}

/** the board: its end face at x, its top just under the blade, running away along +x */
export const Board: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const { side, end } = useMemo(woodTextures, []);
  const mats = useMemo(() => {
    const s = new THREE.MeshStandardMaterial({ map: side, roughness: 0.78, metalness: 0 });
    const e = new THREE.MeshStandardMaterial({ map: end, roughness: 0.85, metalness: 0 });
    return [s, e, s, s, s, s];
  }, [side, end]);
  return (
    <mesh position={[x + 14, y - 1.0 - 0.012, 0]} material={mats} castShadow receiveShadow>
      <boxGeometry args={[28, 2.0, 9.5]} />
    </mesh>
  );
};

function concreteTexture() {
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = "#9EA2A7";
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26000; i++) {
    const v = Math.round(110 + rnd(i, 1) * 90);
    g.fillStyle = `rgba(${v},${v + 2},${v + 5},${(0.15 + rnd(i, 2) * 0.35).toFixed(2)})`;
    const s = 1 + rnd(i, 3) * 3;
    g.fillRect(rnd(i, 4) * 1024, rnd(i, 5) * 1024, s, s);
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(60,62,66,${(0.25 + rnd(i, 6) * 0.3).toFixed(2)})`;
    g.beginPath();
    g.arc(rnd(i, 7) * 1024, rnd(i, 8) * 1024, 1.5 + rnd(i, 9) * 4, 0, Math.PI * 2);
    g.fill();
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

/** the wall: its face at x, standing on the -x side */
export const Wall: React.FC<{ x: number; ghost?: number }> = ({ x, ghost }) => {
  const map = useMemo(concreteTexture, []);
  return (
    <mesh position={[x - 3.5, -1.25, -0.2]} castShadow={ghost === undefined} receiveShadow>
      <boxGeometry args={[7, 5.1, 6.8]} />
      <meshStandardMaterial map={map} roughness={0.95} metalness={0} transparent={ghost !== undefined} opacity={ghost ?? 1} depthWrite={ghost === undefined} />
    </mesh>
  );
};

/** where zero is: a glass sheet across the tape at x, with bright edges, as in the style reel */
export const ZeroPlane: React.FC<{ x: number; y: number; o: number; red?: number; flash?: number }> = ({ x, y, o, red = 0, flash = 0 }) => {
  const h = 2.5;
  const w = 3.6;
  const e = 0.045;
  const col = mixHex(mixHex(C.glass, C.red, red), "#FFFFFF", flash * 0.6);
  const edge = (
    <meshBasicMaterial color={col} transparent opacity={0.95 * o} toneMapped={false} />
  );
  return (
    <group position={[x, y - 0.35, 0]}>
      <mesh>
        <boxGeometry args={[0.02, h, w]} />
        <meshPhysicalMaterial color={col} transparent opacity={(0.22 + 0.3 * flash) * o} roughness={0.05} metalness={0} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[e, e, w]} />
        {edge}
      </mesh>
      <mesh position={[0, -h / 2, 0]}>
        <boxGeometry args={[e, e, w]} />
        {edge}
      </mesh>
      <mesh position={[0, 0, w / 2]}>
        <boxGeometry args={[e, h, e]} />
        {edge}
      </mesh>
      <mesh position={[0, 0, -w / 2]}>
        <boxGeometry args={[e, h, e]} />
        {edge}
      </mesh>
    </group>
  );
};

/** a line of cyan light along an edge where two things touch */
export const ContactGlow: React.FC<{ x: number; y0: number; y1: number; z: number; o: number }> = ({ x, y0, y1, z, o }) =>
  o > 0.01 ? (
    <mesh position={[x, (y0 + y1) / 2, 0]}>
      <boxGeometry args={[0.05, Math.max(0.05, y1 - y0), z]} />
      <meshBasicMaterial color={C.glass} transparent opacity={o} toneMapped={false} />
    </mesh>
  ) : null;

/** pliers with red grips, built from their jaw tips (at `tip`) along their handles. They are seen side-on from the
 *  camera that films the bite: handles up and to the right, jaws pointing down onto the rivets.
 *  open 0..1 (closed..wide), away 0..1 (biting..pulled back up out of the picture) */
export const Pliers: React.FC<{ tip: [number, number, number]; open: number; away: number }> = ({ tip, open, away }) => {
  const { quat, X } = useMemo(() => {
    const X = new THREE.Vector3(0.559, 0.827, 0.056).normalize(); // along the handles
    const Z = new THREE.Vector3(-0.522, 0.299, 0.799).normalize(); // towards the camera
    const Y = new THREE.Vector3().crossVectors(Z, X).normalize(); // the way the jaws close
    const m = new THREE.Matrix4().makeBasis(X, Y, Z);
    return { quat: new THREE.Quaternion().setFromRotationMatrix(m), X };
  }, []);
  const jaw = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(1.45, 0);
    s.lineTo(1.45, 0.34);
    s.quadraticCurveTo(0.6, 0.3, 0.05, 0.08);
    s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
    g.translate(0, 0, -0.18);
    return g;
  }, []);
  const gap = 0.05 + open * 0.42;
  const pos: [number, number, number] = [tip[0] + X.x * 5 * away, tip[1] + X.y * 5 * away, tip[2] + X.z * 5 * away];
  const steel = <meshStandardMaterial color="#A3A9B1" metalness={0.92} roughness={0.32} envMapIntensity={1.2} />;
  const rubber = <meshStandardMaterial color="#D3262F" roughness={0.6} metalness={0} />;
  const handle = (side: 1 | -1) => (
    <group position={[1.6, 0, 0]} rotation={[0, 0, side * (0.1 + open * 0.22)]}>
      <mesh position={[0.35, side * 0.12, 0]} castShadow>
        <boxGeometry args={[0.7, 0.2, 0.3]} />
        {steel}
      </mesh>
      <mesh position={[1.85, side * 0.16, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.2, 2.2, 8, 20]} />
        {rubber}
      </mesh>
    </group>
  );
  return (
    <group position={pos} quaternion={quat}>
      <mesh geometry={jaw} position={[0, gap, 0]} castShadow>
        {steel}
      </mesh>
      <mesh geometry={jaw} position={[0, -gap, 0]} scale={[1, -1, 1]} castShadow>
        {steel}
      </mesh>
      <mesh position={[1.55, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.46, 32]} />
        {steel}
      </mesh>
      {handle(1)}
      {handle(-1)}
    </group>
  );
};
