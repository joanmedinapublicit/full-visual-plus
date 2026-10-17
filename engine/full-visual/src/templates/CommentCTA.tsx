// CommentCTA: the ask, performed. A cursor taps the comment box under the reel, the keyword types itself, the cursor
// sends it, and the reward arrives as a DM before the reel ends. The reward must exist before posting.
import React from "react";
import { Cursor, Travel, blurIn, ease, pop, prog, typeOn } from "../engine";
import { Asset, need, useCues, usePalette } from "./kit";

export type CommentCTAProps = {
  keyword: string;
  typeOn: string; // the keyword starts typing on this word
  sendOn?: string; // the cursor sends it on this word (else as soon as it is typed)
  reward: string; // what arrives in the DM ("Here are all the sources")
  rewardOn?: string;
  handle?: string; // the creator's handle, shown on the DM
  avatar?: string;
  placeholder?: string; // the comment box's own text ("Add a comment…" / "Añade un comentario...")
};

export const CommentCTA: React.FC<{ p: CommentCTAProps }> = ({ p }) => {
  const { f, fps, at, enter, scene } = useCues();
  const pal = usePalette();
  const keyword = need(p.keyword, "keyword", scene.id);
  const t0 = at(need(p.typeOn, "typeOn", scene.id));
  const typed = typeOn(keyword, f, t0, fps, 70);
  const typedAt = t0 + Math.ceil((keyword.length * 70 * fps) / 1000);
  const send = p.sendOn ? Math.max(at(p.sendOn), typedAt + 4) : typedAt + 10;
  const reward = p.rewardOn ? Math.max(at(p.rewardOn), send + 14) : send + 22;
  const sheetTop = 820;
  const boxY = sheetTop + 470;
  const sent = f >= send;
  return (
    <>
      <Travel curve="measured" at={enter} from="bottom" dist={420} dur={18} style={{ position: "absolute", left: 60, top: sheetTop, width: 960 }}>
        <div style={{ position: "relative", background: "#FFFFFF", borderRadius: "40px 40px 0 0", padding: "26px 36px 40px", fontFamily: pal.font.ui, color: "#0B0B0C", boxShadow: "0 -20px 80px rgba(0,0,0,0.35)", height: 620, boxSizing: "border-box" }}>
          <div style={{ width: 90, height: 8, borderRadius: 4, background: "#D0D0D4", margin: "0 auto 22px" }} />
          <div style={{ textAlign: "center", fontSize: 34, fontWeight: 700 }}>Comments</div>
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 26, opacity: 0.55 }}>
            {[0.82, 0.64, 0.74].map((w, i) => (
              <div key={i} style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <div style={{ width: 62, height: 62, borderRadius: 99, background: "#E4E4E8" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ width: `${w * 50}%`, height: 20, borderRadius: 10, background: "#E4E4E8" }} />
                  <div style={{ width: `${w * 90}%`, height: 20, borderRadius: 10, background: "#EEEEF1", marginTop: 12 }} />
                </div>
              </div>
            ))}
          </div>
          {sent && (
            <div style={{ display: "flex", gap: 20, alignItems: "center", marginTop: 26, ...pop(f, send, { from: 0.85 }) }}>
              <div style={{ width: 62, height: 62, borderRadius: 99, background: pal.roles.link }} />
              <div style={{ fontSize: 38, fontWeight: 700 }}>{keyword}</div>
            </div>
          )}
          <div style={{ position: "absolute", left: 36, right: 36, top: boxY - sheetTop, display: "flex", alignItems: "center", gap: 18, border: `2px solid ${f >= t0 - 10 ? pal.roles.link : "#DADADF"}`, borderRadius: 99, padding: "18px 26px" }}>
            <div style={{ flex: 1, fontSize: 38, fontWeight: 600, color: sent ? "#9A9AA2" : typed.text ? "#0B0B0C" : "#9A9AA2" }}>
              {sent ? p.placeholder ?? "Add a comment…" : typed.text || p.placeholder || "Add a comment…"}
              {!sent && f >= t0 - 10 && Math.floor(f / 18) % 2 === 0 && <span style={{ display: "inline-block", width: 3, height: 40, background: "#0B0B0C", verticalAlign: "middle", marginLeft: 3 }} />}
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, color: typed.done && !sent ? pal.roles.link : "#B9B9C0", transform: `scale(${f >= send - 2 && f < send + 4 ? 0.9 : 1})` }}>Post</div>
          </div>
        </div>
      </Travel>
      <Cursor
        path={[
          { f: t0 - 22, x: 760, y: 1500 },
          { f: t0 - 8, x: 300, y: boxY + 18 },
          { f: send - 10, x: 300, y: boxY + 18 },
          { f: send, x: 905, y: boxY + 20 },
          { f: send + 20, x: 930, y: boxY + 110 },
        ]}
        until={reward + 6}
      />
      {f >= reward && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 600, ...pop(f, reward, { from: 0.9 }), transform: `${pop(f, reward, { from: 0.9 }).transform} translateY(${(-60 * (1 - prog(f, reward, 12, ease.out))).toFixed(1)}px)` }}>
          <div style={{ display: "flex", gap: 22, alignItems: "center", background: pal.light ? "#FFFFFF" : "#1E1F23", borderRadius: 34, padding: "26px 30px", boxShadow: pal.shadow, fontFamily: pal.font.ui }}>
            {p.avatar ? <Asset src={p.avatar} style={{ width: 86, height: 86, borderRadius: 99, objectFit: "cover" }} /> : <div style={{ width: 86, height: 86, borderRadius: 99, background: pal.roles.brand }} />}
            <div>
              <div style={{ fontSize: 34, fontWeight: 800, color: pal.ink }}>{p.handle ?? "Instagram"}</div>
              <div style={{ fontSize: 36, color: pal.ink, marginTop: 4, lineHeight: 1.25, ...blurIn(f, reward + 4) }}>{p.reward}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
