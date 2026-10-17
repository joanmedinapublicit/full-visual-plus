// The one continuous shot of the metro reel, as in the style reel: the same tape measure from the first frame to the
// last, never cut. Every scene draws this world from the reel's own clock, so a handover between two scenes cannot be
// seen; what changes is the tape (its hook sliding, its colour) and the camera. Plan:
// workspace/projects/2026-10-15-full-visual-metro/plan.md.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useReel, draw, ease, prog } from "../../../src/engine";
import { Board, ContactGlow, HW, LIP_BOT, Pliers, Studio, T, TOP, TapeMeasure, Wall, ZeroPlane, type HookLook } from "./metro";
import { C, Dust, FONT, H, W, add3, camPath, clamp01, fall, knock, lerp, makeCamera, mixHex, project, ramp, settle, smooth, type Cam, type V3 } from "./kit";

type State = {
  bx: number; // the blade's end, world x
  s: number; // how far the hook is pulled out, 0..T
  jolt: V3; // the whole tape shaken by an impact
  look: HookLook;
  board: { x: number; y: number; on: boolean };
  wall: { x: number; prev: number; on: boolean };
  zero: { x: number; y: number; o: number; red: number; flash: number };
  squash: number; // the rivets crushed by the pliers
  pliers: { on: boolean; open: number; away: number; tip: V3 };
  glowBoard: number;
  glowWall: number;
  cam: Cam;
};

/** a hook rattling on its rivets: it snaps from one end of its slots to the other and rests there (clac, clac) */
const clack = (f: number, period: number, phase = 0) => 0.5 + 0.5 * Math.max(-1, Math.min(1, 2.8 * Math.sin((2 * Math.PI * (f + phase)) / period)));

const D = 1.0; // how far the tape travels left towards the wall
const W0 = -D - T; // the wall's face

function useCues() {
  const { tl } = useReel();
  const g = (w: string, n = 1) => tl.cue(w, n);
  const sc = (id: string) => tl.scenes.find((s) => s.id === id)!.from;
  return useMemo(
    () => ({
      gancho: g("gancho"),
      metro: g("metro"),
      suelto: g("suelto"),
      no: g("no"),
      roto: g("roto"),
      grosor: sc("grosor"),
      mueve: g("mueve"),
      grueso: g("grueso"),
      pelo: g("pelo"),
      tablaS: sc("tabla"),
      tabla: g("tabla"),
      tiras: g("tiras"),
      sale: g("sale"),
      cero: g("cero"),
      tabla2: g("tabla", 2),
      paredS: sc("pared"),
      empujas: g("empujas"),
      pared: g("pared"),
      entra: g("entra"),
      cero2: g("cero", 2),
      pared2: g("pared", 2),
      medidaS: sc("medida"),
      midas1: g("midas"),
      midas2: g("midas", 2),
      grosorW: g("grosor"),
      cuela: g("cuela"),
      medidaW: g("medida"),
      aprietaS: sc("aprieta"),
      aprietas: g("aprietas"),
      dos: g("dos"),
      medidas: g("medidas"),
      mal: g("mal"),
      propositoS: sc("proposito"),
      suelto2: g("suelto", 2),
      proposito: g("propósito"),
      ctaS: sc("cta"),
      envia: g("Envíaselo"),
    }),
    [tl],
  );
}
type K = ReturnType<typeof useCues>;

function stateAt(f: number, k: K): State {
  // ---- the hook's travel s, and where the blade is
  let s: number;
  let bx = 0;
  if (f < k.grosor) {
    // frame 0: already rattling; a hard shake on "suelto"; it calms down through the pause, still on "roto"
    const fast = clack(f, 15, 3);
    const hard = clack(f, 7, 0);
    const slow = 0.5 + (clack(f, 26, 5) - 0.5) * (1 - ramp(f, k.no, k.roto + 10));
    const w1 = ramp(f, k.suelto - 6, k.suelto);
    const w2 = ramp(f, k.suelto + 18, k.suelto + 30);
    s = T * lerp(lerp(fast, hard, w1), slow, w2);
  } else if (f < k.tablaS) {
    // side view: it rests pushed in, then slides the whole of its slot, slowly, on "mueve"; on "pelo" it is
    // tugged once more and stops dead against the end of its slots
    const s0 = T * 0.5;
    const intoIn = ramp(f, k.grosor, k.mueve);
    const out = ramp(f, k.mueve + 4, k.mueve + 40);
    const tug = ramp(f, k.pelo - 16, k.pelo - 8) * (1 - ramp(f, k.pelo - 4, k.pelo));
    s = lerp(lerp(s0, 0, intoIn), T, out) - T * 0.55 * tug;
  } else if (f < k.paredS) {
    // it rests pushed in; the board takes its lip; pulled on "tiras", the blade runs off and the hook stays: "sale"
    const back = ramp(f, k.tablaS, k.tablaS + 24);
    const pull = settle(f, k.tiras + 6, k.sale - k.tiras - 6);
    s = lerp(T * (1 - back), T, pull);
    bx = s; // the hook is held by the board at x = 0
    if (f < k.tablaS + 24) bx = s + 0; // the hook sits at x = 0 before and after
  } else if (f < k.medidaS) {
    // pushed left on "empujas" until the hook meets the wall on "pared"; pushed on, the blade runs in: "entra"
    const travel = fall(f, k.empujas + 2, k.pared - k.empujas - 2);
    const hx = -D * travel;
    const into = settle(f, k.entra - 8, 10);
    s = T * (1 - into);
    bx = hx + s;
  } else if (f < k.aprietaS) {
    // side-on: against the wall it stays in; on the second "midas" the board takes it and it is pulled out
    s = T * settle(f, k.midas2 - 4, 8);
    bx = -D + s;
  } else if (f < k.suelto2 - 4) {
    // crushed by the pliers it no longer moves: it stays out, even against the wall
    s = T;
    bx = -D + T;
  } else {
    // free again: it rattles as on the first frame
    s = T * lerp(1, clack(f - k.suelto2, 15, 4), ramp(f, k.suelto2 - 4, k.suelto2 + 2));
    bx = -D + T;
  }

  // ---- impacts shake the whole tape
  const j = knock(f, k.suelto, 0.09, 5, 1.6) + knock(f, k.pelo, 0.035, 5) + knock(f, k.tabla, 0.06, 5) + knock(f, k.sale, 0.04, 5) + knock(f, k.pared, 0.12, 6) + knock(f, k.entra, 0.04, 5) + knock(f, k.midas2, 0.04, 5) + knock(f, k.aprietas, 0.1, 5, 1.7) + knock(f, k.medidas, 0.05, 5) + knock(f, k.suelto2, 0.06, 5, 1.6);
  const hover = f >= k.tablaS && f < k.paredS ? 0.45 * ramp(f, k.tablaS, k.tablaS + 20) * (1 - fall(f, k.tabla - 7, 7)) : 0;
  const jolt: V3 = [0, j + hover, 0];

  // ---- the hook's colour: red on "roto", steel again on "mueve", glass while its thickness is measured
  const look: HookLook = {
    red: ramp(f, k.roto, k.roto + 6) * (1 - ramp(f, k.mueve - 4, k.mueve + 10)) + ramp(f, k.aprietas, k.aprietas + 6) * (1 - ramp(f, k.suelto2 - 2, k.suelto2 + 8)),
    glass: ramp(f, k.grueso - 16, k.grueso) * (1 - ramp(f, k.tablaS, k.tablaS + 14)),
  };

  // ---- the board rises under the tape and is there by "tabla"; it drops away as the pared scene begins
  const up = settle(f, k.tabla - 24, 18);
  const down = fall(f, k.paredS, 26);
  let board = { x: 0.004, y: -7 * (1 - up) - 9 * down, on: f >= k.tabla - 26 && f < k.paredS + 28 };
  // it comes back for the second "midas", and drops away for "dos medidas"
  if (f >= k.midas2 - 14) board = { x: -D + 0.004, y: -7 * (1 - settle(f, k.midas2 - 12, 12)) - 9 * fall(f, k.dos - 14, 12), on: f < k.dos + 2 };
  // ---- the wall slides in from the left and is there by "pared"
  const wIn = settle(f, k.pared - 16, 16);
  const wPrev = settle(f - 1, k.pared - 16, 16);
  let wall = { x: W0 - 12 * (1 - wIn), prev: W0 - 12 * (1 - wPrev), on: f >= k.pared - 18 };
  // it leaves for the second "midas", comes back to meet the crushed hook on "medidas", and leaves at the end
  const wallX = (g: number) =>
    g < k.dos ? W0 - 14 * fall(g, k.midas2 - 14, 10) : g < k.propositoS ? W0 - 12 * (1 - settle(g, k.medidas - 14, 14)) : W0 - 14 * fall(g, k.propositoS, 14);
  if (f >= k.midas2 - 14) wall = { x: wallX(f), prev: wallX(f - 1), on: f < k.midas2 || (f >= k.medidas - 16 && f < k.propositoS + 16) };

  // ---- zero: a glass sheet that drops onto the face that touches, landing on "cero"
  const z1 = { drop: fall(f, k.cero - 14, 14), gone: ramp(f, k.paredS, k.paredS + 12) };
  const z2 = { drop: fall(f, k.cero2 - 14, 14) };
  let zero = { x: 0, y: 0, o: 0 };
  if (f >= k.cero - 14 && f < k.paredS + 12) zero = { x: 0, y: 1.2 * (1 - z1.drop) + knock(f, k.cero, 0.05, 4), o: smooth(z1.drop * 3) * (1 - z1.gone) };
  if (f >= k.cero2 - 14) zero = { x: W0, y: 1.2 * (1 - z2.drop) + knock(f, k.cero2, 0.05, 4), o: smooth(z2.drop * 3) };
  // side-on it hops to the inner face when the board takes the hook; it stays there when the crushed hook meets the
  // wall, and turns red on "mal"; it goes with the wall
  if (f >= k.medidaS) {
    const hop = ramp(f, k.midas2 - 2, k.midas2 + 4);
    zero = { x: lerp(W0, -D, hop), y: knock(f, k.midas1, 0.06, 4) + knock(f, k.midas2, 0.06, 4), o: (1 - ramp(f, k.aprietaS - 4, k.aprietaS + 4) * (1 - ramp(f, k.dos - 8, k.dos))) * (1 - ramp(f, k.propositoS, k.propositoS + 12)) };
  }
  const zeroRed = ramp(f, k.mal - 2, k.mal + 6);
  const flash = Math.max(0, 1 - Math.abs(f - k.cuela) / 6) + Math.max(0, 1 - Math.abs(f - k.midas1) / 8) * 0.6;

  const glowBoard = ramp(f, k.tabla2 - 2, k.tabla2 + 6) * (1 - ramp(f, k.paredS, k.paredS + 8)) * (0.75 + 0.25 * Math.sin(f / 5));
  const glowWall = ramp(f, k.pared2 - 2, k.pared2 + 6) * (1 - ramp(f, k.medidaS, k.medidaS + 10)) * (0.75 + 0.25 * Math.sin(f / 5));

  // ---- the pliers: in from the right, they bite on "aprietas", crush the rivets, and go
  const squash = ramp(f, k.aprietas, k.aprietas + 4) * (1 - ramp(f, k.suelto2 - 4, k.suelto2 + 2));
  const bite = f > k.aprietas && f < k.aprietas + 24 ? 0.05 * Math.max(0, Math.sin((f - k.aprietas) * 0.5)) : 0;
  const pliers = {
    on: f >= k.aprietas - 16 && f < k.aprietas + 56,
    open: Math.max(0, 1 - settle(f, k.aprietas - 5, 5) + ramp(f, k.aprietas + 30, k.aprietas + 38) - bite),
    away: 1 - settle(f, k.aprietas - 16, 12) + fall(f, k.aprietas + 36, 18),
    tip: [-D + T + 0.8, TOP + 0.13, 0.66] as V3, // on the front rivet
  };

  // ---- the camera: on the hook at the first frame, back to the whole tape on "metro", into the hook on "suelto"; side-on
  // for its thickness; low at the board; round to the right for the wall
  const cam = camPath(f, [
    [-1, 0, { pos: [-5.9, 5.6, 12.2], at: [0.8, -0.1, 0], fov: 30 }],
    [0, k.metro - 14, { pos: [-5.2, 5.1, 11.0], at: [0.75, -0.15, 0], fov: 30 }],
    [k.metro - 14, k.metro + 4, { pos: [-29.56, 15.06, 24.83], at: [4.6, 2.7, 0], fov: 30 }],
    [k.suelto - 12, k.suelto + 2, { pos: [-4.6, 4.8, 10.2], at: [0.6, -0.25, 0], fov: 30 }],
    [k.suelto + 2, k.grosor, { pos: [-4.1, 4.3, 9.4], at: [0.55, -0.25, 0], fov: 30 }],
    [k.grosor, k.mueve + 10, { pos: [0.25, 1.1, 9.0], at: [0.25, -0.35, 0], fov: 30 }],
    [k.mueve + 10, k.grueso, { pos: [0.2, 1.0, 8.2], at: [0.2, -0.3, 0], fov: 30 }],
    [k.tablaS, k.tabla - 4, { pos: [-6.6, 4.1, 11.6], at: [1.3, 0, 0], fov: 30 }],
    [k.tabla - 4, k.paredS, { pos: [-6.0, 3.8, 10.8], at: [1.2, 0, 0], fov: 30 }],
    [k.paredS, k.pared - 4, { pos: [4.8, 4.0, 11.8], at: [-0.5, 0.45, 0], fov: 30 }],
    [k.pared - 4, k.medidaS, { pos: [4.4, 3.8, 11.0], at: [-0.5, 0.4, 0], fov: 30 }],
    // side-on for both ways of measuring
    [k.medidaS, k.midas1 - 4, { pos: [-0.9, 1.0, 12.5], at: [-0.6, 0.1, 0], fov: 30 }],
    [k.midas1 - 4, k.aprietaS, { pos: [-0.88, 0.98, 12.0], at: [-0.6, 0.1, 0], fov: 30 }],
    // the pliers come in from the right; then round to the right to see the wall
    [k.aprietaS - 4, k.aprietaS + 10, { pos: [-9.67, 7.57, 16.77], at: [1.3, 1.3, 0], fov: 30 }],
    [k.aprietaS + 10, k.dos - 12, { pos: [-9.3, 7.4, 16.2], at: [1.3, 1.3, 0], fov: 30 }],
    [k.dos - 12, k.medidas + 4, { pos: [-0.9, 1.0, 12.5], at: [-0.6, 0.1, 0], fov: 30 }],
    [k.medidas + 4, k.propositoS, { pos: [-0.88, 0.98, 12.0], at: [-0.6, 0.1, 0], fov: 30 }],
    // back to the first frame, the hook free again
    [k.propositoS + 4, k.suelto2 - 4, { pos: [-6.66, 5.6, 12.2], at: [0.04, -0.1, 0], fov: 30 }],
    [k.suelto2 - 4, k.ctaS, { pos: [-5.96, 5.1, 11.0], at: [-0.01, -0.15, 0], fov: 30 }],
    [k.ctaS, k.envia + 12, { pos: [-5.96, 5.45, 11.0], at: [-0.01, 0.2, 0], fov: 30 }],
  ]);
  const shake = knock(f, k.suelto, 0.12, 5, 1.7) + knock(f, k.tabla, 0.06, 5, 1.6) + knock(f, k.pared, 0.2, 6, 1.5) + knock(f, k.aprietas, 0.22, 6, 1.6) + knock(f, k.medidas, 0.08, 5, 1.5);
  cam.pos = add3(cam.pos, [shake * 0.6, shake, 0]);

  return { bx, s, jolt, look, board, wall, zero: { ...zero, red: zeroRed, flash }, squash, pliers, glowBoard, glowWall, cam };
}

const CameraRig: React.FC<{ c: Cam }> = ({ c }) => {
  const camera = useThree((x) => x.camera) as import("three").PerspectiveCamera;
  camera.position.set(...c.pos);
  camera.fov = c.fov;
  camera.lookAt(...c.at);
  camera.updateProjectionMatrix();
  return null;
};

const World3D: React.FC<{ st: State }> = ({ st }) => (
  <>
    <CameraRig c={st.cam} />
    <Studio />
    <ambientLight intensity={0.25} />
    {/* a warm key from above and in front, a cool rim from behind, as the style reel lights its tape */}
    <directionalLight
      position={[-6, 14, 9]}
      intensity={2.6}
      color="#FFF1DC"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-14}
      shadow-camera-right={14}
      shadow-camera-top={14}
      shadow-camera-bottom={-14}
      shadow-camera-near={1}
      shadow-camera-far={60}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[10, 4, -9]} intensity={1.2} color="#BFD3FF" />
    <pointLight position={[-1, 4, 2]} intensity={3} distance={12} color="#FFD9A0" />
    <group position={st.jolt}>
      <TapeMeasure bx={st.bx} s={st.s} look={st.look} squash={st.squash} />
    </group>
    {st.board.on && <Board x={st.board.x} y={st.board.y} />}
    {st.board.on && <ContactGlow x={0.01} y0={-0.03} y1={0.03} z={9.5} o={st.glowBoard} />}
    {st.wall.on && <Wall x={st.wall.x} />}
    {st.pliers.on && <Pliers tip={st.pliers.tip} open={st.pliers.open} away={st.pliers.away} />}
    {st.wall.on && Math.abs(st.wall.x - st.wall.prev) > 0.25 &&
      [0.25, 0.5, 0.75].map((t) => <Wall key={t} x={st.wall.x - (st.wall.x - st.wall.prev) * t} ghost={0.28} />)}
    {st.glowWall > 0.01 && (
      <group>
        <ContactGlow x={W0 + 0.01} y0={LIP_BOT} y1={TOP} z={0.05} o={0} />
        {/* the lip's outline on the wall */}
        <mesh position={[W0 + 0.012, TOP, 0]}>
          <boxGeometry args={[0.02, 0.05, 2 * HW]} />
          <meshBasicMaterial color={C.glass} transparent opacity={st.glowWall} toneMapped={false} />
        </mesh>
        <mesh position={[W0 + 0.012, LIP_BOT, 0]}>
          <boxGeometry args={[0.02, 0.05, 2 * HW]} />
          <meshBasicMaterial color={C.glass} transparent opacity={st.glowWall} toneMapped={false} />
        </mesh>
        {[1, -1].map((z) => (
          <mesh key={z} position={[W0 + 0.012, (TOP + LIP_BOT) / 2, z * HW]}>
            <boxGeometry args={[0.02, TOP - LIP_BOT, 0.05]} />
            <meshBasicMaterial color={C.glass} transparent opacity={st.glowWall} toneMapped={false} />
          </mesh>
        ))}
      </group>
    )}
    {st.zero.o > 0.01 && <ZeroPlane x={st.zero.x} y={st.zero.y} o={st.zero.o} red={st.zero.red} flash={st.zero.flash} />}
  </>
);

/** a white arrow along the tape, pointing the way it is pulled or pushed */
const Arrow: React.FC<{ from: { x: number; y: number }; dir: { x: number; y: number }; o: number; slide: number }> = ({ from, dir, o, slide }) => {
  const n = Math.hypot(dir.x, dir.y) || 1;
  const ux = dir.x / n;
  const uy = dir.y / n;
  const len = 150;
  const x0 = from.x + ux * slide;
  const y0 = from.y + uy * slide;
  const x1 = x0 + ux * len;
  const y1 = y0 + uy * len;
  const a = Math.atan2(uy, ux);
  const hx = (t: number) => x1 - Math.cos(a + t) * 46;
  const hy = (t: number) => y1 - Math.sin(a + t) * 46;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={W} height={H}>
      <g style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.55))" }}>
        <line x1={x0} y1={y0} x2={x1 - ux * 8} y2={y1 - uy * 8} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
        <path d={`M${hx(0.62)} ${hy(0.62)} L${x1} ${y1} L${hx(-0.62)} ${hy(-0.62)}`} stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </svg>
  );
};

/** maskK: how much of the 3D fades out above the caption line (1 full frame, 0 inside the phone at the end) */
export const MetroWorld: React.FC<{ maskK?: number }> = ({ maskK = 1 }) => {
  const f = useCurrentFrame();
  const k = useCues();
  const st = stateAt(f, k);
  const cam = makeCamera(st.cam);
  const P = (p: V3) => project(cam, add3(p, st.jolt));
  const hx = st.bx - st.s; // the lip's inner face
  // a fast camera move smears, as a real lens does: the speed of the frame's content, measured at two points
  const prev = makeCamera(stateAt(f - 1, k).cam);
  const speed = Math.max(...([[0.5, -0.3, 0], [8.5, 5.5, 0]] as V3[]).map((p) => {
    const a = project(cam, p);
    const b = project(prev, p);
    return Math.hypot(a.x - b.x, a.y - b.y);
  }));
  const smear = speed > 10 ? Math.min(12, (speed - 10) * 0.12) : 0;

  // the gold ring around the hook on "gancho"
  const ringC = P([hx + 0.5, -0.35, 0]);
  const ringR = Math.abs(P([hx + 0.5, 1.5, 0]).y - ringC.y);
  const ringDraw = draw(f, k.gancho - 2, 12);
  const ringO = ramp(f, k.gancho - 2, k.gancho + 2) * (1 - ramp(f, k.metro + 14, k.metro + 26));

  // the two gold brackets on "grueso": the lip's thickness above, the gap it slides across below
  const bk = ramp(f, k.grueso - 14, k.grueso) * (1 - ramp(f, k.tablaS, k.tablaS + 10));
  const lipO = P([hx - T, TOP, 0]);
  const lipI = P([hx, TOP, 0]);
  const gapA = P([hx, -0.02, 0]);
  const gapB = P([st.bx, -0.02, 0]);
  const up = 170 * bk;

  const gapO = Math.max(ramp(f, k.tiras - 2, k.tiras + 6) * (1 - ramp(f, k.cero - 8, k.cero)), ramp(f, k.entra - 16, k.entra - 8) * (1 - ramp(f, k.entra - 2, k.entra + 6)));
  const gL = P([hx, TOP + 0.02, HW]);
  const gR = P([st.bx, TOP + 0.02, HW]);
  // the arrows: pulled to the right on "tiras", pushed to the left on "empujas"
  const pullO = ramp(f, k.tiras - 2, k.tiras + 6) * (1 - ramp(f, k.sale + 18, k.sale + 30));
  const pushO = ramp(f, k.empujas - 2, k.empujas + 6) * (1 - ramp(f, k.entra + 18, k.entra + 30));
  const aPull = P([st.bx + 2.4, 1.3, 0]);
  const aPush = P([st.bx + 2.2, 1.3, 0]);
  const dirX = { x: P([st.bx + 6, 1.6, 0]).x - aPull.x, y: P([st.bx + 6, 1.6, 0]).y - aPull.y };

  // "0" over the glass sheet
  const zTop = P([st.zero.x, st.zero.y + 1.35, 0]);
  const zPop = 1 + 0.18 * Math.max(0, 1 - Math.abs(f - k.midas1 - 2) / 8) + 0.12 * Math.max(0, 1 - Math.abs(f - k.midas2 - 3) / 8);
  const zCol = mixHex(C.glass, C.red, st.zero.red);

  // "grosor": the gold bracket back on the lip's thickness; on "cuela" it tries to slip into the measure and bounces
  // off the glass of zero; then the measure runs from zero along the tape, ending on "medida"
  const bk2 = ramp(f, k.grosorW - 14, k.grosorW) * (1 - ramp(f, k.aprietaS - 6, k.aprietaS + 2));
  const bounce = f >= k.cuela - 8 && f < k.cuela + 14 ? (f < k.cuela ? fall(f, k.cuela - 8, 8) : Math.exp(-(f - k.cuela) / 4) * Math.cos((f - k.cuela) * 0.55)) : 0;
  const lipW = Math.abs(lipI.x - lipO.x);
  const bdx = bounce * Math.max(18, lipW * 0.55);
  const line = prog(f, k.cuela + 2, k.medidaW - k.cuela - 2, ease.inOut) * (1 - ramp(f, k.aprietaS - 6, k.aprietaS + 2));
  const l0 = P([-D, TOP + 0.12, 0]);
  const l1 = P([-D + 6, TOP + 0.12, 0]);

  // "mal": a red bracket over what is now missing, from the wall to where zero stayed
  const bad = ramp(f, k.mal - 2, k.mal + 6) * (1 - ramp(f, k.propositoS, k.propositoS + 10));
  const r0 = P([W0, -1.75, 0]);
  const r1 = P([-D, -1.75, 0]);
  const pushO2 = ramp(f, k.dos - 6, k.dos + 2) * (1 - ramp(f, k.mal + 14, k.mal + 26));
  const aPush2 = P([st.bx + 1.9, 1.3, 0]);

  // "propósito": a cyan ring round the hook, its zero on top
  const ring2Draw = draw(f, k.proposito - 3, 12);
  const ring2O = ramp(f, k.proposito - 3, k.proposito + 1);

  const mask = `linear-gradient(to bottom, rgba(0,0,0,${(1 - maskK).toFixed(3)}) 380px, #000 560px)`;
  return (
    <AbsoluteFill>
      {/* the warm glow behind the tape, as in the style reel */}
      <div style={{ position: "absolute", left: 540 - 640, top: 1010 - 640, width: 1280, height: 1280, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,176,72,0.20), rgba(255,150,60,0.07) 45%, transparent 70%)", transform: `scale(${(1 + 0.03 * Math.sin(f / 50)).toFixed(4)})` }} />
      <Dust f={f} />
      <div style={{ position: "absolute", inset: 0, filter: smear > 0.3 ? `blur(${smear.toFixed(1)}px)` : undefined, WebkitMaskImage: mask, maskImage: mask }}>
        <ThreeCanvas width={W} height={H} camera={{ position: st.cam.pos, fov: st.cam.fov, near: 0.1, far: 400 }} gl={{ antialias: true, alpha: true }} shadows>
          <World3D st={st} />
        </ThreeCanvas>
      </div>

      {ringO > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: ringO }} width={W} height={H}>
          <circle cx={ringC.x} cy={ringC.y} r={ringR} stroke={C.gold} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={ringDraw.strokeDashoffset} transform={`rotate(-110 ${ringC.x} ${ringC.y})`} style={{ filter: "drop-shadow(0 0 10px rgba(224,178,94,0.8))" }} />
        </svg>
      )}

      {bk > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: bk }} width={W} height={H}>
          <g stroke={C.gold} strokeWidth={7} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(224,178,94,0.8))" }}>
            <path d={`M${lipO.x} ${lipO.y - 14} L${lipO.x} ${lipO.y - 14 - up} L${lipI.x} ${lipI.y - 14 - up} L${lipI.x} ${lipI.y - 14}`} />
            <path d={`M${gapA.x} ${gapA.y + 14} L${gapA.x} ${gapA.y + 14 + up * 0.8} L${gapB.x} ${gapB.y + 14 + up * 0.8} L${gapB.x} ${gapB.y + 14}`} />
          </g>
        </svg>
      )}

      {gapO > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: gapO }} width={W} height={H}>
          <path d={`M${gL.x} ${gL.y - 10} L${gL.x} ${gL.y - 150} L${gR.x} ${gR.y - 150} L${gR.x} ${gR.y - 10}`} stroke={C.gold} strokeWidth={7} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(224,178,94,0.8))" }} />
        </svg>
      )}
      {pullO > 0.01 && <Arrow from={aPull} dir={dirX} o={pullO} slide={40 * settle(f, k.tiras, 30)} />}
      {pushO > 0.01 && <Arrow from={aPush} dir={{ x: -dirX.x, y: -dirX.y }} o={pushO} slide={40 * settle(f, k.empujas, 30)} />}

      {bk2 > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: bk2 }} width={W} height={H}>
          <path d={`M${lipO.x + bdx} ${lipO.y - 14} L${lipO.x + bdx} ${lipO.y - 14 - 170 * bk2} L${lipI.x + bdx} ${lipI.y - 14 - 170 * bk2} L${lipI.x + bdx} ${lipI.y - 14}`} stroke={C.gold} strokeWidth={7} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(224,178,94,0.8))" }} />
        </svg>
      )}
      {line > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={W} height={H}>
          <line x1={l0.x} y1={l0.y} x2={lerp(l0.x, l1.x, line)} y2={lerp(l0.y, l1.y, line)} stroke={C.glass} strokeWidth={8} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px rgba(142,243,234,0.8))" }} />
          <circle cx={l0.x} cy={l0.y} r={11} fill={C.glass} />
        </svg>
      )}
      {pushO2 > 0.01 && <Arrow from={aPush2} dir={{ x: -dirX.x, y: -dirX.y }} o={pushO2} slide={30 * settle(f, k.dos - 6, 30)} />}
      {bad > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: bad }} width={W} height={H}>
          <path d={`M${r0.x} ${r0.y} L${r0.x} ${r0.y + 90} L${r1.x} ${r1.y + 90} L${r1.x} ${r1.y}`} stroke={C.red} strokeWidth={8} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(229,56,59,0.8))" }} />
        </svg>
      )}
      {ring2O > 0.01 && (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: ring2O }} width={W} height={H}>
          <circle cx={ringC.x} cy={ringC.y} r={ringR} stroke={C.glass} strokeWidth={7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={ring2Draw.strokeDashoffset} transform={`rotate(-90 ${ringC.x} ${ringC.y})`} style={{ filter: "drop-shadow(0 0 12px rgba(142,243,234,0.8))" }} />
          <text x={ringC.x} y={ringC.y - ringR + 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={88} fill={C.glass} stroke={C.glassDeep} strokeWidth={5} paintOrder="stroke" opacity={ramp(f, k.proposito + 4, k.proposito + 10)}>0</text>
        </svg>
      )}
      {st.zero.o > 0.01 && (
        <div style={{ position: "absolute", left: zTop.x - 100, top: zTop.y - 90, width: 200, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 132, lineHeight: 1, color: zCol, opacity: clamp01(st.zero.o * 1.4), WebkitTextStroke: `5px ${mixHex(C.glassDeep, "#3A0A0C", st.zero.red)}`, paintOrder: "stroke fill", textShadow: `0 0 24px ${st.zero.red > 0.5 ? "rgba(229,56,59,0.55)" : "rgba(142,243,234,0.55)"}`, transform: `scale(${zPop.toFixed(3)})`, transformOrigin: "50% 80%" }}>
          0
        </div>
      )}
    </AbsoluteFill>
  );
};
