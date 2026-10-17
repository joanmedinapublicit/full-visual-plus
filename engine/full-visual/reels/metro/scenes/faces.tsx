// Friends in the share sheet: drawn faces with Spanish first names. Never a photo of a real person, never a GitHub
// face. Each is a small portrait as a profile picture is: a backdrop, shoulders, a lit face, hair, a smile.
import React from "react";

type Hair = "short" | "long" | "curly" | "bun" | "buzz" | "side" | "afro";
export type Friend = {
  name: string;
  bg: [string, string]; // backdrop, light to dark
  skin: string;
  shade: string; // the skin in shadow
  hair: string;
  style: Hair;
  shirt: string;
  beard?: boolean;
  glasses?: boolean;
  headset?: boolean;
};

export const FRIENDS: Friend[] = [
  { name: "Lucía", bg: ["#f2b36d", "#c9733a"], skin: "#f3c9ad", shade: "#d9a283", hair: "#4a2716", style: "long", shirt: "#f4f1ea" },
  { name: "Javi", bg: ["#5c7cfa", "#2f3fa8"], skin: "#e3b08c", shade: "#c08865", hair: "#1f140e", style: "short", shirt: "#1e1f24" },
  { name: "Marta", bg: ["#63c3a6", "#2b8a6e"], skin: "#f6d3bd", shade: "#dcae93", hair: "#7a4a24", style: "bun", shirt: "#c2410c", glasses: true },
  { name: "Dani", bg: ["#ffd166", "#e09f3e"], skin: "#c98d65", shade: "#a66d49", hair: "#24170f", style: "side", shirt: "#2b6cb0", beard: true },
  { name: "Carmen", bg: ["#e599b7", "#b5537a"], skin: "#8a5a3c", shade: "#6c4329", hair: "#141010", style: "afro", shirt: "#fdf6e3" },
  { name: "Pablo", bg: ["#9aa5b1", "#5d6875"], skin: "#f1c6a8", shade: "#d49f80", hair: "#3b2a1e", style: "buzz", shirt: "#3f6212" },
  { name: "Laura", bg: ["#a5d8ff", "#4d8fd1"], skin: "#f7d5c0", shade: "#e0b39a", hair: "#d9a74a", style: "long", shirt: "#7c2d12" },
  { name: "Sergio", bg: ["#c3a6f0", "#7b5cc4"], skin: "#d9a27d", shade: "#b67e5a", hair: "#2a1c14", style: "short", shirt: "#e5e7eb", glasses: true },
  { name: "Álex", bg: ["#f08c7a", "#b6493a"], skin: "#eab794", shade: "#c99272", hair: "#5a3420", style: "curly", shirt: "#0f766e" },
];

const backHair = (s: Hair, c: string) => {
  if (s === "long") return <path d="M27 46 Q24 18 50 16 Q76 18 73 46 L76 88 Q62 94 50 92 Q38 94 24 88Z" fill={c} />;
  if (s === "afro") return <circle cx="50" cy="38" r="28" fill={c} />;
  if (s === "bun") return <circle cx="50" cy="14" r="9" fill={c} />;
  return null;
};

const frontHair = (s: Hair, c: string) => {
  switch (s) {
    case "short":
      return <path d="M30 42 Q27 20 48 17 Q70 15 71 38 Q66 28 56 27 Q44 26 36 31 Q32 35 30 42Z" fill={c} />;
    case "long":
      return <path d="M30 46 Q28 22 50 20 Q72 21 70 46 Q66 30 54 28 Q44 34 32 38Z" fill={c} />;
    case "bun":
      return <path d="M30 42 Q29 20 50 19 Q71 20 70 42 Q66 29 50 28 Q35 29 30 42Z" fill={c} />;
    case "side":
      return <path d="M30 44 Q27 19 50 17 Q73 18 70 40 Q60 28 42 30 Q36 33 30 44Z" fill={c} />;
    case "buzz":
      return <path d="M31 38 Q31 21 50 20 Q69 21 69 38 Q62 29 50 29 Q38 29 31 38Z" fill={c} opacity={0.85} />;
    case "curly":
      return (
        <g fill={c}>
          {[[34, 30], [40, 23], [48, 20], [56, 21], [63, 25], [68, 32], [31, 38], [69, 39]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={7.5} />
          ))}
        </g>
      );
    case "afro":
      return <path d="M30 40 Q32 24 50 24 Q68 24 70 40 Q62 31 50 31 Q38 31 30 40Z" fill={c} />;
  }
};

/** a drawn profile picture */
export const FriendFace: React.FC<{ p: Friend; size: number; id: string }> = ({ p, size, id }) => {
  const g = `cf-${id}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", borderRadius: size / 2 }}>
      <defs>
        <clipPath id={`${g}-c`}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <radialGradient id={`${g}-bg`} cx="0.3" cy="0.25" r="0.9">
          <stop offset="0" stopColor={p.bg[0]} />
          <stop offset="1" stopColor={p.bg[1]} />
        </radialGradient>
        <radialGradient id={`${g}-skin`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor={p.skin} />
          <stop offset="0.7" stopColor={p.skin} />
          <stop offset="1" stopColor={p.shade} />
        </radialGradient>
        <linearGradient id={`${g}-shirt`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.shirt} />
          <stop offset="1" stopColor={p.shirt} stopOpacity={0.75} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${g}-c)`}>
        <rect width="100" height="100" fill={`url(#${g}-bg)`} />
        <ellipse cx="50" cy="104" rx="46" ry="12" fill="#000" opacity={0.18} />
        {backHair(p.style, p.hair)}
        {/* shoulders and neck */}
        <path d="M12 104 Q14 74 50 71 Q86 74 88 104Z" fill={`url(#${g}-shirt)`} />
        <path d="M12 104 Q14 74 50 71 Q86 74 88 104Z" fill="#000" opacity={0.08} />
        <path d="M42 58 L58 58 L59 73 Q50 78 41 73Z" fill={p.shade} />
        {/* ears, head */}
        <ellipse cx="30.5" cy="47" rx="3.6" ry="5.2" fill={p.shade} />
        <ellipse cx="69.5" cy="47" rx="3.6" ry="5.2" fill={p.shade} />
        <ellipse cx="50" cy="44" rx="19.5" ry="23" fill={`url(#${g}-skin)`} />
        {p.beard && <path d="M31 47 Q32 68 50 68.5 Q68 68 69 47 Q66 59 58 58 Q50 61 42 58 Q34 59 31 47Z" fill={p.hair} opacity={0.92} />}
        {frontHair(p.style, p.hair)}
        {/* brows, eyes, nose, smile */}
        <path d="M37.5 38.5 Q42 36 46 38" stroke={p.hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M54 38 Q58 36 62.5 38.5" stroke={p.hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="42" cy="44.5" rx="2.3" ry="2.7" fill="#22160f" />
        <ellipse cx="58" cy="44.5" rx="2.3" ry="2.7" fill="#22160f" />
        <circle cx="42.8" cy="43.6" r="0.8" fill="#fff" />
        <circle cx="58.8" cy="43.6" r="0.8" fill="#fff" />
        <path d="M50 46 Q48.6 51.5 50.6 52.4" stroke={p.shade} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="38" cy="51.5" rx="3.6" ry="2" fill="#e8796b" opacity={0.18} />
        <ellipse cx="62" cy="51.5" rx="3.6" ry="2" fill="#e8796b" opacity={0.18} />
        <path d="M43.5 56 Q50 61.5 56.5 56 Q50 58.4 43.5 56Z" fill="#7a2f22" stroke="#7a2f22" strokeWidth="1.1" strokeLinejoin="round" />
        {p.glasses && (
          <g stroke="#1b1b1b" strokeWidth="1.6" fill="rgba(255,255,255,0.08)">
            <rect x="35" y="39.5" width="13" height="10" rx="4" />
            <rect x="52" y="39.5" width="13" height="10" rx="4" />
            <path d="M48 44 H52" fill="none" />
          </g>
        )}
        {p.headset && (
          <g>
            <path d="M27 48 Q26 14 50 13 Q74 14 73 48" stroke="#2a2b31" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M27 48 Q26 14 50 13 Q74 14 73 48" stroke="#5a5d68" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity={0.7} />
            <rect x="21" y="40" width="10" height="17" rx="4.5" fill="#2a2b31" />
            <rect x="69" y="40" width="10" height="17" rx="4.5" fill="#2a2b31" />
            <rect x="69.8" y="42" width="2.4" height="13" rx="1.2" fill="#E0B25E" opacity={0.9} />
            <path d="M27 56 Q30 64 40 63" stroke="#2a2b31" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="41" cy="63" r="2.2" fill="#2a2b31" />
          </g>
        )}
      </g>
    </svg>
  );
};
