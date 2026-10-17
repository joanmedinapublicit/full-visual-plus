// Plus, Biblioteca de escenas: the registry. A reel's scenes.json names a template and its props per scene id:
//   { "scenes": { "hook": { "template": "BigNumber", "props": { "value": 5000, "prefix": "$", "land": "5,000" } } } }
// What each template takes is in catalog.json (read by scripts/plus/scenes.mjs, which validates a reel's scenes.json
// against its caption before anything renders). A scene written by hand in scenes/index.tsx always wins.
import React from "react";
import type { SceneMap } from "../engine/Stage";
import { AppWindow } from "./AppWindow";
import { Bars } from "./Bars";
import { BigNumber } from "./BigNumber";
import { Checklist } from "./Checklist";
import { CommentCTA } from "./CommentCTA";
import { DocumentPage } from "./Document";
import { Gauge } from "./Gauge";
import { Logos } from "./Logos";
import { Person } from "./Person";
import { Phone } from "./Phone";
import { Quote } from "./Quote";
import { Timeline } from "./Timeline";
import { Versus } from "./Versus";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Template = React.FC<{ p: any }>;

export const templates: Record<string, Template> = {
  BigNumber,
  AppWindow,
  Checklist,
  Bars,
  Gauge,
  Document: DocumentPage,
  Phone,
  Versus,
  Person,
  Logos,
  Timeline,
  CommentCTA,
  Quote,
};

export type SceneSpec = { template: string; props?: Record<string, unknown>; layers?: SceneSpec[] };
export type ScenesFile = { scenes: Record<string, SceneSpec> };

/** one scene: a template, or several drawn on top of each other (a Source over a BigNumber, a Phone over Logos) */
function build(id: string, spec: SceneSpec): React.FC {
  const parts = [spec, ...(spec.layers ?? [])];
  for (const part of parts) {
    if (!templates[part.template]) {
      throw new Error(`scenes.json, scene "${id}": no template called "${part.template}". Known: ${Object.keys(templates).join(", ")}`);
    }
  }
  const Scene: React.FC = () => (
    <>
      {parts.map((part, i) => {
        const T = templates[part.template];
        return <T key={i} p={part.props ?? {}} />;
      })}
    </>
  );
  Scene.displayName = `Template(${id}: ${parts.map((p) => p.template).join(" + ")})`;
  return Scene;
}

export function scenesFromJson(file: ScenesFile | undefined): SceneMap {
  if (!file?.scenes) return {};
  return Object.fromEntries(Object.entries(file.scenes).map(([id, spec]) => [id, build(id, spec)]));
}
