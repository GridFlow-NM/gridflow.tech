import "@fontsource-variable/archivo/standard.css";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// LinkedIn launch post for the new gridflow.tech (square, 1080x1080, 30 fps).
// Beats: logo + "new gridflow.tech" -> headline -> site tour in a browser frame
//        (home scrolls, then Applications / Benefits / Team) -> three numbers -> URL.

export const LAUNCH_FPS = 30;
export const LAUNCH_DURATION = 510; // 17 s

const DEEP = "#0E2A47";
const BLUE = "#0563A8";
const V5 = "#E8B93E";
const PAPER = "#F3F6F9";
const INK = "#13263A";
const MUTED = "#B9CBE0";
const VANADIUM = ["#7B4BC4", "#3F9A62", "#2F78C4", "#E8B93E"];

const FONT = "'Archivo Variable', sans-serif";

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------- small helpers ---------- */

const useSpring = (delay: number, opts: { damping?: number; stiffness?: number; mass?: number } = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: opts.damping ?? 18, stiffness: opts.stiffness ?? 120, mass: opts.mass ?? 0.9 },
  });
};

const fadeOut = (frame: number, from: number, len = 12) =>
  interpolate(frame, [from, from + len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* Slow drifting "flow lines" behind everything: four vanadium colours as soft pipes. */
const FlowLines: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: "absolute", inset: 0 }}>
        {VANADIUM.map((c, i) => {
          const y = 180 + i * 240;
          const dash = 1400;
          const off = -((frame * (1.6 + i * 0.3)) % dash);
          return (
            <g key={c}>
              <path
                d={`M -40 ${y} C 260 ${y - 120}, 420 ${y + 160}, 700 ${y} S 1000 ${y - 140}, 1120 ${y + 40}`}
                fill="none"
                stroke={c}
                strokeWidth={3}
                strokeOpacity={0.16}
              />
              <path
                d={`M -40 ${y} C 260 ${y - 120}, 420 ${y + 160}, 700 ${y} S 1000 ${y - 140}, 1120 ${y + 40}`}
                fill="none"
                stroke={c}
                strokeWidth={3}
                strokeOpacity={0.55}
                strokeLinecap="round"
                strokeDasharray={`28 ${dash}`}
                strokeDashoffset={off}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Beat 1: logo + title (0–105) ---------- */
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = useSpring(4, { damping: 16 });
  const line = useSpring(26);
  const sub = useSpring(40);
  const out = fadeOut(frame, 92, 13);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <div style={{ transform: `scale(${0.7 + logo * 0.3}) translateY(${(1 - logo) * 30}px)`, opacity: logo }}>
        <Img src={staticFile("gridflow-logo-dark-bg.png")} style={{ width: 420, height: "auto" }} />
      </div>
      <div
        style={{
          marginTop: 44,
          height: 3,
          width: interpolate(line, [0, 1], [0, 220]),
          background: V5,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          marginTop: 30,
          fontFamily: FONT,
          fontSize: 54,
          fontWeight: 720,
          fontStretch: "106%",
          color: "#fff",
          letterSpacing: -1,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 24}px)`,
        }}
      >
        A new home at gridflow.tech
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Beat 2: headline (105–180) ---------- */
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["Grid", "storage", "that", "lasts", "decades,", "without", "the", "fire", "risk."];
  const out = fadeOut(frame, 64, 12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 96px", opacity: out }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 104,
          lineHeight: 1.0,
          fontWeight: 760,
          fontStretch: "108%",
          letterSpacing: -3,
          color: "#fff",
          display: "flex",
          flexWrap: "wrap",
          gap: "0 26px",
        }}
      >
        {words.map((w, i) => {
          const s = spring({ frame: frame - i * 3, fps: LAUNCH_FPS, config: { damping: 20, stiffness: 160 } });
          const hot = w === "fire" || w === "risk.";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: s,
                transform: `translateY(${(1 - s) * 40}px)`,
                color: hot ? V5 : "#fff",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Beat 3: site tour in a browser frame (180–390) ---------- */
const BROWSER_W = 920;
const BROWSER_H = 640;
const BAR_H = 52;

const Browser: React.FC<{ children: React.ReactNode; url: string }> = ({ children, url }) => (
  <div
    style={{
      width: BROWSER_W,
      height: BROWSER_H,
      borderRadius: 22,
      background: "#fff",
      boxShadow: "0 40px 90px -30px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
      overflow: "hidden",
      position: "relative",
    }}
  >
    <div
      style={{
        height: BAR_H,
        background: "#E9EEF4",
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        gap: 8,
        fontFamily: FONT,
      }}
    >
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
      ))}
      <div
        style={{
          marginLeft: 18,
          flex: 1,
          height: 32,
          borderRadius: 8,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          fontSize: 16,
          color: INK,
          fontWeight: 560,
        }}
      >
        <span style={{ color: "#3F9A62", marginRight: 8 }}>🔒</span>
        {url}
      </div>
    </div>
    <div style={{ position: "absolute", top: BAR_H, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>{children}</div>
  </div>
);

type Page = { file: string; url: string; label: string; scroll?: number };
const PAGES: Page[] = [
  { file: "site-home-full.png", url: "gridflow.tech", label: "Home", scroll: 1150 },
  { file: "site-applications.png", url: "gridflow.tech/applications", label: "Applications" },
  { file: "site-benefits.png", url: "gridflow.tech/benefits", label: "Benefits" },
  { file: "site-team.png", url: "gridflow.tech/team", label: "Team" },
];
const PAGE_LEN = [84, 42, 42, 42]; // frames each (home gets the long scroll)

const Tour: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useSpring(0, { damping: 18, stiffness: 90 });
  const total = PAGE_LEN.reduce((a, b) => a + b, 0);
  const out = fadeOut(frame, total - 10, 10);

  // which page is showing, and local frame within it
  let acc = 0;
  let idx = 0;
  let local = frame;
  for (let i = 0; i < PAGES.length; i++) {
    if (frame < acc + PAGE_LEN[i]) {
      idx = i;
      local = frame - acc;
      break;
    }
    acc += PAGE_LEN[i];
    idx = i;
    local = frame - acc;
  }
  const page = PAGES[idx];
  const inner = BROWSER_W; // image rendered at browser width
  const scale = inner / 2560; // screenshots are 2x of 1280
  const scroll =
    page.scroll != null
      ? interpolate(local, [14, PAGE_LEN[idx] - 6], [0, page.scroll], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  const slide = spring({ frame: local, fps: LAUNCH_FPS, config: { damping: 20, stiffness: 140 } });

  // tab pills
  const pills = PAGES.map((p, i) => (
    <div
      key={p.label}
      style={{
        fontFamily: FONT,
        fontSize: 22,
        fontWeight: 620,
        padding: "8px 18px",
        borderRadius: 999,
        color: i === idx ? DEEP : MUTED,
        background: i === idx ? V5 : "rgba(255,255,255,0.06)",
        transition: "none",
      }}
    >
      {p.label}
    </div>
  ));

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <div
        style={{
          position: "absolute",
          top: 96,
          display: "flex",
          gap: 12,
          opacity: enter,
          transform: `translateY(${(1 - enter) * -20}px)`,
        }}
      >
        {pills}
      </div>
      <div
        style={{
          transform: `translateY(${(1 - enter) * 120 + 30}px) scale(${0.92 + enter * 0.08})`,
          opacity: enter,
        }}
      >
        <Browser url={page.url}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: inner,
              transform: `translateX(${(1 - slide) * 60}px) translateY(${-scroll * scale}px)`,
              opacity: slide,
            }}
          >
            <Img src={staticFile(page.file)} style={{ width: inner, height: "auto", display: "block" }} />
          </div>
        </Browser>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Beat 4: three numbers (390–450) ---------- */
const STATS = [
  { big: "Water-based", small: "No thermal runaway", color: "#2F78C4" },
  { big: "20–30 yrs", small: "Service life, minimal fade", color: "#3F9A62" },
  { big: "4–12+ hrs", small: "Duration set by tank size", color: V5 },
];

const Stats: React.FC = () => {
  const frame = useCurrentFrame();
  const out = fadeOut(frame, 58, 10);
  const title = useSpring(0);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out, padding: "0 80px" }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 560,
          color: MUTED,
          marginBottom: 40,
          opacity: title,
          transform: `translateY(${(1 - title) * 16}px)`,
        }}
      >
        Why vanadium flow
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
        {STATS.map((s, i) => {
          const sp = spring({ frame: frame - 6 - i * 7, fps: LAUNCH_FPS, config: { damping: 16, stiffness: 120 } });
          return (
            <div
              key={s.big}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "26px 34px",
                borderRadius: 20,
                background: "rgba(255,255,255,0.05)",
                borderLeft: `6px solid ${s.color}`,
                opacity: sp,
                transform: `translateX(${(1 - sp) * 80}px)`,
                fontFamily: FONT,
              }}
            >
              <div style={{ fontSize: 64, fontWeight: 760, fontStretch: "106%", color: "#fff", letterSpacing: -2, minWidth: 420 }}>
                {s.big}
              </div>
              <div style={{ fontSize: 28, fontWeight: 520, color: MUTED }}>{s.small}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Beat 5: CTA (450–510) ---------- */
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const mark = useSpring(0, { damping: 14 });
  const url = useSpring(10);
  const pill = useSpring(22, { damping: 12 });
  const glow = interpolate(frame, [0, 60], [0.3, 0.7]);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: 350,
          background: `radial-gradient(circle, rgba(5,99,168,${glow}) 0%, rgba(14,42,71,0) 65%)`,
        }}
      />
      <div style={{ transform: `scale(${0.6 + mark * 0.4}) rotate(${(1 - mark) * -20}deg)`, opacity: mark }}>
        <Img src={staticFile("g-mark.png")} style={{ width: 200, height: 200 }} />
      </div>
      <div
        style={{
          marginTop: 36,
          fontFamily: FONT,
          fontSize: 96,
          fontWeight: 780,
          fontStretch: "108%",
          letterSpacing: -3,
          color: "#fff",
          opacity: url,
          transform: `translateY(${(1 - url) * 24}px)`,
        }}
      >
        gridflow.tech
      </div>
      <div
        style={{
          marginTop: 28,
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 680,
          color: DEEP,
          background: V5,
          padding: "12px 30px",
          borderRadius: 999,
          opacity: pill,
          transform: `scale(${0.8 + pill * 0.2})`,
        }}
      >
        Now live · Built in New Mexico
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Assemble ---------- */
export const SiteLaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const linesOpacity = interpolate(frame, [0, 20, 180, 200, 390, 410], [0, 1, 1, 0.35, 0.35, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: DEEP, fontFamily: FONT }}>
      <FlowLines opacity={linesOpacity} />
      <Sequence from={0} durationInFrames={105}>
        <Intro />
      </Sequence>
      <Sequence from={105} durationInFrames={76}>
        <Headline />
      </Sequence>
      <Sequence from={180} durationInFrames={210}>
        <Tour />
      </Sequence>
      <Sequence from={390} durationInFrames={68}>
        <Stats />
      </Sequence>
      <Sequence from={450} durationInFrames={60}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
