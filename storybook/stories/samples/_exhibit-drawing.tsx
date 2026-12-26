// token-ok-file: an architectural drawing; every colour is a token or a color-mix of tokens (.exhibit-draw).
import { DEPTH, HEIGHT, ROOMS, SWINGS, WIDTH, camera, cut, paintOrder, smooth, viewAt, type Cut, type Point } from "./_exhibit-model";

const STYLE = `
.exhibit-draw { --ex-line: color-mix(in oklab, var(--text-strong) 62%, var(--overlay));
  --ex-top: color-mix(in oklab, var(--text-strong) 3%, var(--overlay)); --ex-front: color-mix(in oklab, var(--text-strong) 12%, var(--overlay));
  --ex-side: color-mix(in oklab, var(--text-strong) 22%, var(--overlay)); --ex-poche: color-mix(in oklab, var(--primary) 82%, var(--text-strong));
  --ex-item: color-mix(in oklab, var(--primary) 13%, var(--overlay)); --ex-item-side: color-mix(in oklab, var(--primary) 30%, var(--overlay));
  --ex-floor: color-mix(in oklab, var(--warning) 9%, var(--overlay)); --ex-glass: color-mix(in oklab, var(--primary) 34%, transparent); }
`;

type Face = { points: Point[]; fill: string };

/** The visible faces of one box, with the fill that matches its kind and whether it was cut. */
function faces(box: Cut, look: readonly number[], project: (x: number, y: number, z: number) => Point): Face[] {
  const [x0, x1] = box.x;
  const [y0, y1] = box.y;
  const [z0, z1] = box.z;
  const tone = (plain: string, sliced: boolean) => {
    if (box.kind === "glass") return "var(--ex-glass)";
    if (sliced && box.kind !== "furniture") return "var(--ex-poche)";
    if (box.kind === "furniture") return plain === "var(--ex-top)" ? "var(--ex-item)" : "var(--ex-item-side)";
    if (box.kind === "slab" && plain === "var(--ex-top)") return "var(--ex-floor)";
    return plain;
  };
  const out: Face[] = [];
  const add = (fill: string, corners: [number, number, number][]) => out.push({ fill, points: corners.map((c) => project(...c)) });
  if (look[1]! > 1e-4) add(tone("var(--ex-front)", box.cutFront), [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  if (look[0]! > 1e-4) add(tone("var(--ex-side)", false), [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]);
  if (look[0]! < -1e-4) add(tone("var(--ex-side)", false), [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]);
  if (look[2]! < -1e-4) add(tone("var(--ex-top)", box.cutTop), [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
  return out;
}

const path = (points: Point[], close = true) => `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}${close ? "Z" : ""}`;

const W = 1000;
const H = 720;

export function Drawing({ t, label }: { t: number; label: string }) {
  const view = viewAt(t);
  const { look, project } = camera(view);
  const boxes = cut(view);

  const plan = 1 - smooth(t, 0.04, 0.22);
  const section = smooth(t, 0.32, 0.48) * (1 - smooth(t, 0.52, 0.66));
  const model = smooth(t, 0.72, 0.95);
  const roofZ = HEIGHT + 1.7 * model;

  // Fit what is on screen, so every view fills the sheet.
  const reach: [number, number, number][] = boxes.flatMap((b) => b.x.flatMap((x) => b.y.flatMap((y) => b.z.map((z) => [x, y, z] as [number, number, number]))));
  // Room for what is drawn around the walls: roof outline, dimensions, the cut roof slab.
  if (model > 0) for (const x of [0, WIDTH]) for (const y of [0, DEPTH]) reach.push([x, y, HEIGHT + (roofZ - HEIGHT) * model]);
  if (plan > 0) reach.push([-2.4 * plan, 0, 0], [0, -1.4 * plan, 0]);
  if (section > 0) reach.push([0, view.cutY, HEIGHT + 0.3 * section], [-2.1 * section, view.cutY, 0]);
  const flat = reach.map((p) => project(...p));
  const us = flat.map((p) => p[0]);
  const vs = flat.map((p) => p[1]);
  const [minU, maxU, minV, maxV] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const margin = 110 - 50 * model - 30 * section;
  const scale = Math.min((W - margin * 2) / (maxU - minU), (H - margin * 1.4) / (maxV - minV));
  const sheet = (x: number, y: number, z: number): Point => {
    const [u, v] = project(x, y, z);
    return [W / 2 + (u - (minU + maxU) / 2) * scale, H / 2 + (v - (minV + maxV) / 2) * scale];
  };

  const bounds = boxes.map((b) => {
    const pts = b.x.flatMap((x) => b.y.flatMap((y) => b.z.map((z) => sheet(x, y, z))));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return [Math.min(...xs) + 0.5, Math.min(...ys) + 0.5, Math.max(...xs) - 0.5, Math.max(...ys) - 0.5];
  });

  const text = (x: number, y: number, z: number, lines: string[], opacity: number, anchor: "middle" | "end" = "middle") => {
    const [u, v] = sheet(x, y, z);
    return (
      <text key={lines.join()} x={u} y={v} textAnchor={anchor} opacity={opacity} fontSize="21" fill="var(--text-strong)" stroke="var(--overlay)" strokeWidth="6" paintOrder="stroke">
        {lines.map((line, i) => (
          <tspan key={line} x={u} dy={i ? 24 : 0} fontWeight={i ? 400 : 600}>
            {line}
          </tspan>
        ))}
      </text>
    );
  };

  const level = (z: number, name: string) => {
    const [u, v] = sheet(0, view.cutY, z);
    return (
      <g key={name}>
        <path d={`M${u - 92} ${v}H${u - 8}`} stroke="var(--ex-line)" strokeDasharray="6 5" />
        <path d={`M${u - 80} ${v}l-7-11h14z`} fill="var(--text-strong)" />
        <text x={u - 66} y={v - 7} fontSize="19" fill="var(--text-strong)">
          {name}
        </text>
      </g>
    );
  };

  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} className="exhibit-draw block size-full">
      <style href="exhibit-drawing" precedence="default">
        {STYLE}
      </style>
      {/* Ground under the section cut. */}
      {section > 0 ? (
        <g opacity={section}>
          <path d={path([sheet(-1.2, view.cutY, -0.35), sheet(13.2, view.cutY, -0.35), sheet(13.2, view.cutY, -1.2), sheet(-1.2, view.cutY, -1.2)])} fill="url(#ex-earth)" />
          <path d={path([sheet(-1.2, view.cutY, -0.35), sheet(13.2, view.cutY, -0.35)], false)} stroke="var(--text-strong)" strokeWidth="2.5" />
        </g>
      ) : null}
      <defs>
        <pattern id="ex-earth" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="var(--ex-line)" strokeWidth="1.5" />
        </pattern>
      </defs>

      <g stroke="var(--ex-line)" strokeWidth="1.1" strokeLinejoin="round">
        {paintOrder(boxes, look, bounds).map((box, i) => (
          <g key={i}>
            {faces(box, look, sheet).map((face, j) => (
              <path key={j} d={path(face.points)} fill={face.fill} />
            ))}
          </g>
        ))}
      </g>

      {plan > 0 ? (
        <g opacity={plan}>
          <g stroke="var(--ex-line)" strokeWidth="1.2" fill="none">
            {SWINGS.map((s) => {
              const arc = Array.from({ length: 13 }, (_, i) => {
                const a = ((s.from + i * 7.5) * Math.PI) / 180;
                return sheet(s.x + Math.cos(a), s.y + Math.sin(a), 0);
              });
              return <path key={`${s.x}-${s.y}`} d={`${path(arc, false)}L${sheet(s.x, s.y, 0).join(" ")}`} />;
            })}
            {/* Overall dimensions. */}
            <path d={path([sheet(0, -0.7, 0), sheet(12, -0.7, 0)], false)} />
            <path d={path([sheet(-0.7, 0, 0), sheet(-0.7, 9, 0)], false)} />
            {[[0, -0.7, 0, 0.2], [12, -0.7, 0, 0.2], [-0.7, 0, 0.2, 0], [-0.7, 9, 0.2, 0]].map(([x, y, dx, dy]) => (
              <path key={`${x}-${y}`} d={path([sheet(x! - dx!, y! - dy!, 0), sheet(x! + dx!, y! + dy!, 0)], false)} />
            ))}
          </g>
          {text(6, -1.15, 0, ["12,00 m"], 1)}
          {text(-0.95, 4.5, 0, ["9,00 m"], 1, "end")}
          {ROOMS.map((room) => text(room.at[0], room.at[1], 0, [room.name, room.area], 1))}
        </g>
      ) : null}

      {section > 0 ? (
        <g opacity={section}>
          {/* The roof slab, cut by the same plane. */}
          <path d={path([sheet(-0.2, view.cutY, HEIGHT), sheet(WIDTH + 0.2, view.cutY, HEIGHT), sheet(WIDTH + 0.2, view.cutY, HEIGHT + 0.3), sheet(-0.2, view.cutY, HEIGHT + 0.3)])} fill="var(--ex-poche)" />
          {level(0, "±0,00")}
          {level(HEIGHT, "+3,00")}
          {/* A person for scale. */}
          <g transform={`translate(${sheet(7.3, view.cutY, 0).join(" ")}) scale(${scale / 100})`} fill="var(--text-strong)">
            <circle cy="-163" r="13" />
            <path d="M-20-105c0-30 8-42 20-42s20 12 20 42l-7 3-4-24v36l-2 90h-11l-2-62-2 62h-11l-2-90v-36l-4 24z" />
          </g>
          {text(2.4, view.cutY, 2.5, ["Yatak Odası"], 1)}
          {text(6.4, view.cutY, 2.5, ["Salon"], 1)}
          {text(10, view.cutY, 2.5, ["Çalışma"], 1)}
        </g>
      ) : null}

      {model > 0 ? (
        <g opacity={model} fill="none" stroke="var(--primary)" strokeWidth="2">
          <path d={path([sheet(0, 0, roofZ), sheet(12, 0, roofZ), sheet(12, 9, roofZ), sheet(0, 9, roofZ)])} fill="var(--primary)" fillOpacity="0.05" />
          {[[0, 0], [12, 0], [12, 9], [0, 9]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={path([sheet(x!, y!, HEIGHT), sheet(x!, y!, roofZ)], false)} strokeDasharray="5 6" strokeWidth="1.5" />
          ))}
        </g>
      ) : null}
    </svg>
  );
}
