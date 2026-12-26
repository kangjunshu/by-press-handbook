import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { interviewRewrites, micScenarios } from "./content";

gsap.registerPlugin(Draggable);

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgAudience = `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`;

// === 1. 第 02 章：参数与曝光三角实验室 ===
const APERTURES = [1.8, 2.8, 4, 5.6, 8, 11];
const SHUTTERS = [50, 100, 200, 500, 1000];
const ISOS = [100, 200, 400, 800, 1600, 3200, 6400];

export function CameraVisualLab({
  embedTab,
}: {
  embedTab?: "flicker" | "log" | "wb" | "exposure" | "filter";
}) {
  const [tab, setTab] = useState<"exposure" | "flicker" | "log" | "wb" | "filter">(
    embedTab ?? "exposure",
  );
  const [filterKind, setFilterKind] = useState<"none" | "nd" | "cpl" | "mist">("none");
  const [shutterBad, setShutterBad] = useState(true);
  const [wb, setWb] = useState<"3200" | "4300" | "5600" | "7200" | "awb">("5600");
  const [splitPct, setSplitPct] = useState(50);

  // Exposure triangle state
  const [apIdx, setApIdx] = useState(1); // F2.8
  const [shIdx, setShIdx] = useState(0); // 1/50
  const [isoIdx, setIsoIdx] = useState(3); // ISO 800

  const rootRef = useRef<HTMLDivElement>(null);
  const flickerRef = useRef<HTMLDivElement>(null);
  const wbImgRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const evNeedleRef = useRef<HTMLDivElement>(null);

  const activeTab = embedTab ?? tab;

  // Calculate relative EV (0 = balanced at F2.8, 1/50, ISO 800)
  const ev =
    (1 - apIdx) * 0.9 +
    (0 - shIdx) * 0.95 +
    (isoIdx - 3) * 0.95;
  const clampedEv = Math.max(-2.5, Math.min(2.5, ev));
  const noiseOpacity = isoIdx >= 5 ? (isoIdx - 4) * 0.24 : 0;

  useEffect(() => {
    if (activeTab !== "exposure" || !evNeedleRef.current) return;
    const pct = ((clampedEv + 2.5) / 5) * 100;
    const ctx = gsap.context(() => {
      gsap.to(evNeedleRef.current, { left: `${pct}%`, duration: 0.28, ease: "power2.out" });
    }, rootRef);
    return () => ctx.revert();
  }, [activeTab, clampedEv]);

  // 50Hz Flicker banding animation
  useEffect(() => {
    if (activeTab !== "flicker") return;
    const el = flickerRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (shutterBad) {
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(
          el,
          { yPercent: 0 },
          { yPercent: 22, duration: 1.05, ease: "none", repeat: -1 },
        );
      } else {
        gsap.to(el, { opacity: 0, duration: 0.25, ease: "power2.out" });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [activeTab, shutterBad]);

  // GSAP Draggable Log vs Rec.709 Curtain
  useEffect(() => {
    if (activeTab !== "log") return;
    const stage = stageRef.current;
    const handle = handleRef.current;
    const clip = clipRef.current;
    if (!stage || !handle || !clip) return;

    const ctx = gsap.context(() => {
      const apply = (x: number) => {
        const w = stage.clientWidth || 1;
        const pct = Math.min(100, Math.max(0, (x / w) * 100));
        setSplitPct(Math.round(pct));
        gsap.set(clip, { clipPath: `inset(0 ${100 - pct}% 0 0)` });
      };

      const startX = (stage.clientWidth || 600) * 0.5;
      gsap.set(handle, { x: startX });
      apply(startX);

      const draggables = Draggable.create(handle, {
        type: "x",
        bounds: stage,
        inertia: false,
        onDrag() {
          apply(this.x);
        },
      });

      const onResize = () => {
        const w = stage.clientWidth || 1;
        const nextX = w * 0.5;
        gsap.set(handle, { x: nextX });
        apply(nextX);
        draggables[0]?.update(true);
      };
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
        draggables.forEach((d) => d.kill());
      };
    }, rootRef);

    return () => ctx.revert();
  }, [activeTab]);

  // White balance Kelvin transitions
  useEffect(() => {
    if (activeTab !== "wb") return;
    const img = wbImgRef.current;
    if (!img) return;
    const map: Record<string, string> = {
      "3200": "sepia(0.32) hue-rotate(-14deg) saturate(1.18) brightness(0.99)",
      "4300": "sepia(0.14) hue-rotate(-6deg) saturate(1.06)",
      "5600": "none",
      "7200": "hue-rotate(12deg) saturate(1.12) brightness(1.01) contrast(1.02)",
    };

    const ctx = gsap.context(() => {
      if (wb === "awb") {
        const tl = gsap.timeline({ repeat: -1 });
        tl.to(img, { filter: map["3200"], duration: 1.15, ease: "sine.inOut" })
          .to(img, { filter: map["7200"], duration: 1.25, ease: "sine.inOut" })
          .to(img, { filter: map["5600"], duration: 1.0, ease: "sine.inOut" });
      } else {
        gsap.to(img, { filter: map[wb], duration: 0.45, ease: "power2.out" });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [activeTab, wb]);

  const moveCurtainTo = (pct: number) => {
    const stage = stageRef.current;
    const handle = handleRef.current;
    const clip = clipRef.current;
    if (!stage || !handle || !clip) return;
    const x = ((stage.clientWidth || 1) * pct) / 100;
    gsap.to(handle, { x, duration: 0.35, ease: "power2.out" });
    gsap.to(clip, {
      clipPath: `inset(0 ${100 - pct}% 0 0)`,
      duration: 0.35,
      ease: "power2.out",
    });
    setSplitPct(pct);
  };

  const exposureTip =
    ev > 1.1
      ? "画面偏亮过曝。户外请先拧 ND 减光镜，再考虑收小光圈，别急着拉快快门。"
      : ev < -1.1
        ? "画面偏暗。优先开大光圈或补灯，实在暗再把 ISO 提到高原生档。"
        : isoIdx >= 5
          ? "曝光够了，但 ISO 偏高，暗部开始出现噪点颗粒。"
          : shIdx >= 3
            ? "快门太高了，拍人走动或挥手会显得一顿一顿的。"
            : "曝光和动态模糊比较均衡，适合现场开拍。";

  return (
    <section ref={rootRef} className={embedTab ? "" : "tool-card"}>
      {!embedTab && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">画面实验</span>
            <h3>拨一拨参数，看画面怎么变</h3>
          </div>
        </div>
      )}

      {!embedTab && (
        <div className="chip-row">
          <button type="button" className={`chip${activeTab === "exposure" ? " is-active" : ""}`} onClick={() => setTab("exposure")}>
            曝光三角试调
          </button>
          <button type="button" className={`chip${activeTab === "flicker" ? " is-active" : ""}`} onClick={() => setTab("flicker")}>
            50Hz 频闪对比
          </button>
          <button type="button" className={`chip${activeTab === "log" ? " is-active" : ""}`} onClick={() => setTab("log")}>
            Log 灰片卷帘
          </button>
          <button type="button" className={`chip${activeTab === "wb" ? " is-active" : ""}`} onClick={() => setTab("wb")}>
            白平衡色温偏移
          </button>
          <button type="button" className={`chip${activeTab === "filter" ? " is-active" : ""}`} onClick={() => setTab("filter")}>
            滤镜对比
          </button>
        </div>
      )}

      {activeTab === "filter" && (
        <>
          <div className="lab-viewport">
            <img
              className="lab-photo"
              src={imgWide}
              alt="滤镜效果对比"
              style={{
                filter:
                  filterKind === "nd"
                    ? "brightness(0.76) contrast(1.04)"
                    : filterKind === "cpl"
                      ? "contrast(1.1) saturate(1.16) brightness(0.95)"
                      : filterKind === "mist"
                        ? "brightness(1.08) contrast(0.78) blur(0.8px) saturate(0.9)"
                        : "none",
                transition: "filter 0.3s ease",
              }}
            />
            {filterKind === "mist" && <div className="mist-veil" />}
            <div className="lab-hud">
              <span className={`hud-pill ${filterKind === "mist" ? "is-bad" : filterKind === "none" ? "" : "is-good"}`}>
                {filterKind === "none"
                  ? "无滤镜（干净直出）"
                  : filterKind === "nd"
                    ? "ND 减光镜（大太阳保快门 1/60s）"
                    : filterKind === "cpl"
                      ? "CPL 偏振镜（消玻璃/水面反光）"
                      : "过重黑柔（高光发雾变脏）"}
              </span>
            </div>
          </div>
          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            <button type="button" className={`chip${filterKind === "none" ? " is-active" : ""}`} onClick={() => setFilterKind("none")}>原片无镜</button>
            <button type="button" className={`chip${filterKind === "nd" ? " is-active" : ""}`} onClick={() => setFilterKind("nd")}>ND 减光镜</button>
            <button type="button" className={`chip${filterKind === "cpl" ? " is-active" : ""}`} onClick={() => setFilterKind("cpl")}>CPL 偏振镜</button>
            <button type="button" className={`chip${filterKind === "mist" ? " is-active" : ""}`} onClick={() => setFilterKind("mist")}>反面：重黑柔</button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            {filterKind === "nd"
              ? "户外晴天拧上 ND 镜压曝光，不用靠拉快快门牺牲动作自然感。"
              : filterKind === "cpl"
                ? "拍玻璃展柜、水面或晴空时用 CPL 消反光，室内暗场不用记得拧下来。"
                : filterKind === "mist"
                  ? "正式新闻和会议活动不要常驻重黑柔，高光糊成白雾会让脸和字幕显脏。"
                  : "日常室内和正式活动保持镜片干净直出就够用。"}
          </p>
        </>
      )}

      {activeTab === "exposure" && (
        <>
          <div className="lab-viewport">
            <img
              className="lab-photo"
              src={imgWide}
              alt="曝光三角实时模拟"
              style={{
                filter: `brightness(${Math.max(0.32, Math.min(1.9, 1 + clampedEv * 0.34))}) contrast(${isoIdx >= 5 ? 0.94 : 1})`,
                transition: "filter 0.2s ease",
              }}
            />
            <div className="grain-overlay" style={{ opacity: noiseOpacity }} />
            <div className="lab-hud">
              <span className="hud-pill mono">
                F{APERTURES[apIdx]} · 1/{SHUTTERS[shIdx]}s · ISO {ISOS[isoIdx]}
              </span>
              <span className={`hud-pill ${Math.abs(ev) > 1.1 ? "is-bad" : isoIdx >= 5 ? "" : "is-good"}`}>
                EV {ev >= 0 ? "+" : ""}
                {ev.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="ev-bar" aria-label="曝光标尺">
            <span>-2</span>
            <span>-1</span>
            <span>0</span>
            <span>+1</span>
            <span>+2</span>
            <div ref={evNeedleRef} className="ev-needle" />
          </div>

          <div className="exp-sliders">
            <label>
              <span>光圈（控制景深与进光）</span>
              <b className="mono">F{APERTURES[apIdx]}</b>
              <input type="range" min={0} max={APERTURES.length - 1} step={1} value={apIdx} onChange={(e) => setApIdx(Number(e.target.value))} />
            </label>
            <label>
              <span>快门（影响动态模糊）</span>
              <b className="mono">1/{SHUTTERS[shIdx]}s</b>
              <input type="range" min={0} max={SHUTTERS.length - 1} step={1} value={shIdx} onChange={(e) => setShIdx(Number(e.target.value))} />
            </label>
            <label>
              <span>ISO（过高会有噪点）</span>
              <b className="mono">{ISOS[isoIdx]}</b>
              <input type="range" min={0} max={ISOS.length - 1} step={1} value={isoIdx} onChange={(e) => setIsoIdx(Number(e.target.value))} />
            </label>
          </div>

          <div className="chip-row" style={{ marginTop: 12, marginBottom: 6 }}>
            <button type="button" className="chip" onClick={() => { setApIdx(1); setShIdx(0); setIsoIdx(3); }}>
              报告厅常用
            </button>
            <button type="button" className="chip" onClick={() => { setApIdx(0); setShIdx(0); setIsoIdx(6); }}>
              晴天过曝演示
            </button>
            <button type="button" className="chip" onClick={() => { setApIdx(4); setShIdx(3); setIsoIdx(6); }}>
              噪点 + 快门僵硬
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>{exposureTip}</p>
        </>
      )}

      {activeTab === "flicker" && (
        <>
          <div className="lab-viewport">
            <img className="lab-photo" src={imgWide} alt="报告厅 LED 舞台实拍示意" />
            <div ref={flickerRef} className="flicker-layer" />
            <div className="lab-hud">
              <span className="hud-pill mono">4K · 30fps · {shutterBad ? "1/60s" : "1/50s"}</span>
              <span className={`hud-pill ${shutterBad ? "is-bad" : "is-good"}`}>
                {shutterBad ? "横条滚动频闪" : "无明显频闪"}
              </span>
            </div>
          </div>
          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            <button type="button" className={`chip${shutterBad ? " is-active" : ""}`} onClick={() => setShutterBad(true)}>
              1/60s（易频闪）
            </button>
            <button type="button" className={`chip${!shutterBad ? " is-active" : ""}`} onClick={() => setShutterBad(false)}>
              1/50s（国内 50Hz）
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            {shutterBad
              ? "国内电网是 50Hz，用 1/60s 拍 LED 大屏和日光灯，容易出现不断滚动的黑横条。"
              : "切到 1/50s 或 1/100s，试录 5 秒回放确认横条消失再正式开拍。"}
          </p>
        </>
      )}

      {activeTab === "log" && (
        <>
          <div ref={stageRef} className="lab-viewport">
            <img className="lab-photo" src={imgWide} alt="Rec.709 还原效果" />
            <div ref={clipRef} className="log-before-clip">
              <img className="log-before-img" src={imgWide} alt="Log 灰片原片" />
            </div>
            <div ref={handleRef} className="log-handle" role="slider" aria-label="拖动对比灰片与还原" aria-valuenow={splitPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="log-knob">↔</div>
            </div>
            <div className="lab-hud">
              <span className="hud-pill mono">拖动中线对比 ({splitPct}%)</span>
            </div>
            <span className="log-tag-left">Log 灰片原片</span>
            <span className="log-tag-right">官方 LUT 还原</span>
          </div>
          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            <button type="button" className="chip" onClick={() => moveCurtainTo(85)}>看灰片</button>
            <button type="button" className="chip" onClick={() => moveCurtainTo(50)}>各占一半</button>
            <button type="button" className="chip" onClick={() => moveCurtainTo(15)}>看还原</button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            灰片靠后期套还原 LUT 保留亮暗细节；当天急着发的活动，直接用标准色彩模式更省事。
          </p>
        </>
      )}

      {activeTab === "wb" && (
        <>
          <div className="lab-viewport">
            <img ref={wbImgRef} className="lab-photo" src={imgWide} alt="白平衡色温偏移示意" />
            <div className="lab-hud">
              <span className="hud-pill mono">
                {wb === "awb" ? "AWB 自动白平衡（不停漂移）" : `手动锁定 ${wb}K`}
              </span>
              <span className={`hud-pill ${wb === "5600" ? "is-good" : wb === "awb" ? "is-bad" : ""}`}>
                {wb === "5600" ? "肤色自然" : wb === "3200" ? "偏暖发黄" : wb === "4300" ? "微暖室内" : wb === "7200" ? "偏冷发蓝" : "随灯光乱变"}
              </span>
            </div>
          </div>
          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            {(
              [
                ["3200", "3200K 偏暖"],
                ["4300", "4300K 混光"],
                ["5600", "5600K 准确"],
                ["7200", "7200K 偏蓝"],
                ["awb", "AWB 漂移"],
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} type="button" className={`chip${wb === k ? " is-active" : ""}`} onClick={() => setWb(k)}>
                {lbl}
              </button>
            ))}
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            自动白平衡在舞台换灯、PPT 切页时会不断偏色，整场尽量手动锁定固定 K 值。
          </p>
        </>
      )}
    </section>
  );
}

// === 2. 第 03 章：五景别取景框 / 运镜练习 / 180° 轴线 ===
const shots = [
  { id: "wide", label: "全景", src: imgWide, scale: 1, origin: "50% 50%", pos: "50% 50%", desc: "交代场地和人数，开场定调。" },
  { id: "mid", label: "中景", src: imgWide, scale: 1.72, origin: "32% 52%", pos: "32% 52%", desc: "交代主体动作和讲台关系。" },
  { id: "close", label: "近景", src: imgAudience, scale: 1.48, origin: "68% 38%", pos: "68% 38%", desc: "看清表情，眼睛落上三分线附近。" },
  { id: "detail", label: "特写", src: imgDetail, scale: 1.18, origin: "40% 56%", pos: "40% 56%", desc: "手部签字、证书印章，用来藏跳切。" },
  { id: "react", label: "反应镜头", src: imgAudience, scale: 1, origin: "50% 50%", pos: "50% 50%", desc: "台下听讲和记笔记，垫在发言中间。" },
] as const;

type MoveKind = "static" | "push" | "pull" | "pan" | "bad";

export function FramingAndAxisLab({
  embedTab,
}: {
  embedTab?: "framing" | "axis" | "move";
}) {
  const [tab, setTab] = useState<"framing" | "move" | "axis">(embedTab ?? "framing");
  const [shotIdx, setShotIdx] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [badHeadroom, setBadHeadroom] = useState(false);
  const [camPos, setCamPos] = useState<"A" | "B" | "C">("A");
  const [moveKind, setMoveKind] = useState<MoveKind>("push");
  const [movePhase, setMovePhase] = useState<"idle" | "start" | "mid" | "end">("idle");

  const rootRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const moveImgRef = useRef<HTMLImageElement>(null);
  const camMarkerRef = useRef<SVGGElement>(null);
  const moveTlRef = useRef<gsap.core.Timeline | null>(null);

  const activeTab = embedTab ?? tab;
  const currentShot = shots[shotIdx];

  useEffect(() => {
    if (activeTab !== "framing" || !photoRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(photoRef.current, {
        scale: currentShot.scale,
        transformOrigin: currentShot.origin,
        yPercent: badHeadroom ? 18 : 0,
        duration: 0.5,
        ease: "power3.out",
      });
    }, rootRef);
    return () => ctx.revert();
  }, [activeTab, shotIdx, badHeadroom, currentShot]);

  useEffect(() => {
    if (activeTab !== "axis" || !camMarkerRef.current) return;
    const coords = {
      A: { x: 135, y: 196, rot: -32 },
      B: { x: 345, y: 196, rot: -148 },
      C: { x: 320, y: 48, rot: 142 },
    };
    const p = coords[camPos];
    const ctx = gsap.context(() => {
      gsap.to(camMarkerRef.current, {
        attr: { transform: `translate(${p.x} ${p.y}) rotate(${p.rot})` },
        duration: 0.5,
        ease: "power3.out",
      });
    }, rootRef);
    return () => ctx.revert();
  }, [activeTab, camPos]);

  useEffect(() => {
    return () => {
      moveTlRef.current?.kill();
    };
  }, []);

  function playMove(kind: MoveKind) {
    setMoveKind(kind);
    moveTlRef.current?.kill();
    const img = moveImgRef.current;
    if (!img) return;
    gsap.set(img, { scale: kind === "pull" ? 1.24 : kind === "pan" ? 1.18 : 1.02, xPercent: kind === "pan" ? -5 : 0, yPercent: 0, rotation: 0 });
    const tl = gsap.timeline({
      onComplete: () => setMovePhase("idle"),
    });
    moveTlRef.current = tl;

    if (kind === "bad") {
      setMovePhase("mid");
      tl.to(img, { scale: 1.2, xPercent: 4, yPercent: -2, rotation: 1.2, duration: 0.35, ease: "power4.in" })
        .to(img, { scale: 1.08, xPercent: -5, yPercent: 2, rotation: -1.4, duration: 0.4, ease: "power1.inOut" })
        .to(img, { scale: 1.22, xPercent: 3, rotation: 0.8, duration: 0.45, ease: "power3.out" })
        .to(img, { scale: 1.02, xPercent: 0, yPercent: 0, rotation: 0, duration: 0.45 });
      return;
    }

    setMovePhase("start");
    tl.to({}, { duration: 1.2, onComplete: () => setMovePhase("mid") });
    if (kind === "static") {
      tl.to({}, { duration: 2.2, onComplete: () => setMovePhase("end") });
    } else if (kind === "push") {
      tl.to(img, { scale: 1.22, duration: 2.4, ease: "sine.inOut", onComplete: () => setMovePhase("end") });
    } else if (kind === "pull") {
      tl.to(img, { scale: 1.02, duration: 2.4, ease: "sine.inOut", onComplete: () => setMovePhase("end") });
    } else {
      tl.to(img, { xPercent: 5, duration: 2.4, ease: "sine.inOut", onComplete: () => setMovePhase("end") });
    }
    tl.to({}, { duration: 1.2 });
  }

  return (
    <section ref={rootRef} className={embedTab ? "" : "tool-card"}>
      {!embedTab && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">取景与运镜</span>
            <h3>五景别、运镜起落幅与 180° 轴线</h3>
          </div>
        </div>
      )}

      {!embedTab && (
        <div className="chip-row">
          <button type="button" className={`chip${activeTab === "framing" ? " is-active" : ""}`} onClick={() => setTab("framing")}>
            景别与留头空间
          </button>
          <button type="button" className={`chip${activeTab === "move" ? " is-active" : ""}`} onClick={() => setTab("move")}>
            运镜练习
          </button>
          <button type="button" className={`chip${activeTab === "axis" ? " is-active" : ""}`} onClick={() => setTab("axis")}>
            180° 轴线
          </button>
        </div>
      )}

      {activeTab === "framing" && (
        <>
          <div className="lab-viewport">
            <img
              ref={photoRef}
              key={currentShot.src}
              className="lab-photo"
              src={currentShot.src}
              alt={currentShot.label}
              style={{ objectPosition: currentShot.pos }}
            />
            {showGrid && <div className="grid-thirds" />}
            <div className="headroom-guide">
              <span>{badHeadroom ? "头顶留空过多" : "留头空间参考线"}</span>
            </div>
            <div className="viewfinder-corners" />
            <div className="lab-hud">
              <span className="hud-pill mono">景别 · {currentShot.label}</span>
              <span className={`hud-pill ${badHeadroom ? "is-bad" : "is-good"}`}>
                {badHeadroom ? "构图偏下" : "眼睛落上三分线附近"}
              </span>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            {shots.map((s, i) => (
              <button key={s.id} type="button" className={`chip${shotIdx === i ? " is-active" : ""}`} onClick={() => setShotIdx(i)}>
                {s.label}
              </button>
            ))}
            <button type="button" className={`chip${showGrid ? " is-active" : ""}`} onClick={() => setShowGrid((v) => !v)}>
              九宫格
            </button>
            <button type="button" className={`chip${badHeadroom ? " is-active" : ""}`} onClick={() => setBadHeadroom((v) => !v)}>
              {badHeadroom ? "恢复留头" : "模拟偏低"}
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>{currentShot.desc}</p>
        </>
      )}

      {activeTab === "move" && (
        <>
          <div className="lab-viewport">
            <img ref={moveImgRef} className="lab-photo" src={imgWide} alt="运镜练习画面" />
            <div className="viewfinder-corners" />
            <div className="lab-hud">
              <span className="hud-pill mono">
                {movePhase === "start" ? "① 起幅定住 2 秒" : movePhase === "mid" ? (moveKind === "bad" ? "急起急停乱晃" : "② 匀速移动") : movePhase === "end" ? "③ 落幅定住 2 秒" : "点击下方手法播放"}
              </span>
            </div>
          </div>
          <div className="move-phases">
            <span className={movePhase === "start" ? "is-on" : ""}>起幅定 2 秒</span>
            <span className={movePhase === "mid" ? (moveKind === "bad" ? "is-bad" : "is-on") : ""}>匀速移动</span>
            <span className={movePhase === "end" ? "is-on" : ""}>落幅定 2 秒</span>
          </div>
          <div className="chip-row" style={{ marginTop: 12, marginBottom: 6 }}>
            {(
              [
                ["static", "固定镜头"],
                ["push", "缓推"],
                ["pull", "缓拉"],
                ["pan", "匀速横摇"],
                ["bad", "反面：乱晃"],
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} type="button" className={`chip${moveKind === k ? " is-active" : ""}`} onClick={() => playMove(k)}>
                {lbl}
              </button>
            ))}
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            固定稳镜最容易剪接。真要推拉摇移，动之前和停下来后各多录两秒。
          </p>
        </>
      )}

      {activeTab === "axis" && (
        <>
          <div className="axis-grid">
            <div className="axis-stage" aria-label="180度轴线俯视舞台">
              <svg viewBox="0 0 480 280">
                <line x1="40" y1="126" x2="440" y2="126" stroke="#2196f3" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.65" />
                <text x="240" y="92" textAnchor="middle" fill="#2196f3" fontSize="11.5" fontFamily="PuHui, sans-serif">180° 轴线（同一侧拍摄不跳轴）</text>
                <rect x="40" y="126" width="400" height="106" fill="rgba(33,150,243,0.06)" rx="8" />
                <text x="240" y="252" textAnchor="middle" fill="#636c78" fontSize="11">安全拍摄区（机位 A / B）</text>
                <text x="120" y="42" textAnchor="middle" fill="#c02626" fontSize="11">越轴危险区（机位 C）</text>
                <circle cx="170" cy="126" r="20" fill="#1e293b" />
                <text x="170" y="130" textAnchor="middle" fill="#fff" fontSize="11">嘉宾</text>
                <circle cx="310" cy="126" r="20" fill="#0284c7" />
                <text x="310" y="130" textAnchor="middle" fill="#fff" fontSize="11">记者</text>
                <text x="135" y="220" textAnchor="middle" fill="#636c78" fontSize="10">机位 A</text>
                <text x="345" y="220" textAnchor="middle" fill="#636c78" fontSize="10">机位 B</text>
                <text x="320" y="34" textAnchor="middle" fill="#c02626" fontSize="10">机位 C（越轴）</text>
                <g ref={camMarkerRef} transform="translate(135 196) rotate(-32)">
                  <rect x="-14" y="-10" width="24" height="20" rx="4" fill={camPos === "C" ? "#c02626" : "#2196f3"} />
                  <polygon points="10,-6 21,-11 21,11 10,6" fill={camPos === "C" ? "#ef4444" : "#38bdf8"} />
                </g>
              </svg>
            </div>

            <div className="axis-preview">
              <div className="axis-frames">
                <div className="axis-shot">
                  <small>镜头 1 · 拍嘉宾</small>
                  <div className="axis-face">→</div>
                  <strong>朝右看</strong>
                </div>
                <div className={`axis-shot${camPos === "C" ? " is-crossed" : ""}`}>
                  <small>镜头 2 · 切{camPos === "A" ? "主拍" : camPos === "B" ? "反打" : "越轴"}</small>
                  <div className="axis-face">{camPos === "C" ? "→" : "←"}</div>
                  <strong>{camPos === "C" ? "也朝右看" : "朝左看"}</strong>
                </div>
              </div>
              <p className="tool-sub" style={{ marginBottom: 0 }}>
                {camPos === "C"
                  ? "两镜头接起来两人都朝右看，观众容易分不清谁在跟谁说话。"
                  : camPos === "B"
                    ? "待在同一侧拍正反打，视线一左一右自然接上。"
                    : "先用机位 A 定住两个人的位置和视线关系。"}
              </p>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: 14, marginBottom: 0 }}>
            <button type="button" className={`chip${camPos === "A" ? " is-active" : ""}`} onClick={() => setCamPos("A")}>机位 A（主拍）</button>
            <button type="button" className={`chip${camPos === "B" ? " is-active" : ""}`} onClick={() => setCamPos("B")}>机位 B（反打）</button>
            <button type="button" className={`chip${camPos === "C" ? " is-active" : ""}`} onClick={() => setCamPos("C")}>机位 C（越轴）</button>
          </div>
        </>
      )}
    </section>
  );
}

// === 3. 第 04 章：三点布光与自然光模拟 ===
export function LightingStudioLab({ embed = false }: { embed?: boolean }) {
  const [keyOn, setKeyOn] = useState(true);
  const [fillOn, setFillOn] = useState(true);
  const [rimOn, setRimOn] = useState(true);
  const [topOn, setTopOn] = useState(false);
  const [backlit, setBacklit] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!previewRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(previewRef.current, { opacity: 0.92 }, { opacity: 1, duration: 0.25 });
    }, previewRef);
    return () => ctx.revert();
  }, [keyOn, fillOn, rimOn, topOn, backlit]);

  function applyPreset(p: "three" | "window" | "top" | "back") {
    if (p === "three") {
      setKeyOn(true); setFillOn(true); setRimOn(true); setTopOn(false); setBacklit(false);
    } else if (p === "window") {
      setKeyOn(true); setFillOn(false); setRimOn(false); setTopOn(false); setBacklit(false);
    } else if (p === "top") {
      setKeyOn(false); setFillOn(false); setRimOn(false); setTopOn(true); setBacklit(false);
    } else {
      setKeyOn(false); setFillOn(false); setRimOn(true); setTopOn(false); setBacklit(true);
    }
  }

  const verdict = backlit
    ? "背景过亮、人脸发暗。让人物侧身或换个角度别背对窗户。"
    : topOn && !keyOn
      ? "正头顶荧光灯照下来，眼窝和鼻子下方阴影较重。"
      : keyOn && fillOn && rimOn
        ? "标准三点布光：主光塑形，辅光柔和暗部，轮廓光把人和背景分开。"
        : keyOn
          ? "单侧 45° 主光（类似窗边自然光），有明暗过渡，日常采访已经很好看。"
          : "画面缺少主方向光，建议至少打开主光或靠窗站位。";

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">布光模拟</span>
            <h3>开关这几盏灯，看看脸部和背景光影变化</h3>
          </div>
        </div>
      )}

      <div className="chip-row">
        <button type="button" className="chip" onClick={() => applyPreset("three")}>标准三点布光</button>
        <button type="button" className="chip" onClick={() => applyPreset("window")}>窗边 45° 自然光</button>
        <button type="button" className="chip" onClick={() => applyPreset("top")}>反面：正头顶灯</button>
        <button type="button" className="chip" onClick={() => applyPreset("back")}>反面：背对大窗</button>
      </div>

      <div className="light-grid">
        <div ref={previewRef} className="lab-viewport">
          <img
            className="lab-photo"
            src={imgAudience}
            alt="室内光线模拟"
            style={{
              filter: backlit
                ? "brightness(0.58) contrast(1.18)"
                : topOn && !keyOn
                  ? "brightness(0.84) saturate(0.82) contrast(1.12)"
                  : !keyOn && !fillOn && !rimOn
                    ? "brightness(0.45)"
                    : "brightness(1.04) contrast(1.02)",
              transition: "filter 0.35s ease",
            }}
          />
          {keyOn && <div className="light-overlay light-key" />}
          {fillOn && <div className="light-overlay light-fill" />}
          {rimOn && <div className="light-overlay light-rim" />}
          {topOn && <div className="light-overlay light-top" />}
          {backlit && <div className="light-overlay light-back" />}
          <div className="lab-hud">
            <span className={`hud-pill ${backlit || (topOn && !keyOn) ? "is-bad" : keyOn ? "is-good" : ""}`}>
              {backlit ? "逆光发黑" : topOn && !keyOn ? "顶灯阴影重" : keyOn && fillOn && rimOn ? "三点均衡" : keyOn ? "窗侧柔光" : "缺主光"}
            </span>
          </div>
        </div>

        <div className="light-controls">
          <div className="light-diagram">
            <svg viewBox="0 0 260 190">
              <circle cx="130" cy="94" r="22" fill="#1e293b" />
              <text x="130" y="98" textAnchor="middle" fill="#fff" fontSize="10.5">受访者</text>
              <rect x="118" y="156" width="24" height="16" rx="4" fill="#64748b" />
              <text x="130" y="183" textAnchor="middle" fill="#636c78" fontSize="10">相机</text>

              <circle cx="62" cy="140" r="14" fill={keyOn ? "#f59e0b" : "#94a3b8"} opacity={keyOn ? 0.9 : 0.25} />
              <text x="62" y="168" textAnchor="middle" fill="currentColor" fontSize="10">主光 45°</text>

              <circle cx="198" cy="140" r="12" fill={fillOn ? "#38bdf8" : "#94a3b8"} opacity={fillOn ? 0.85 : 0.25} />
              <text x="198" y="168" textAnchor="middle" fill="currentColor" fontSize="10">辅光</text>

              <circle cx="194" cy="40" r="11" fill={rimOn ? "#e0f2fe" : "#94a3b8"} stroke="#0284c7" strokeWidth="1" opacity={rimOn ? 0.95 : 0.25} />
              <text x="194" y="22" textAnchor="middle" fill="currentColor" fontSize="10">轮廓光</text>

              {topOn && (
                <>
                  <circle cx="130" cy="48" r="11" fill="#cbd5e1" stroke="#c02626" strokeWidth="1.2" />
                  <text x="130" y="30" textAnchor="middle" fill="#c02626" fontSize="10">顶灯</text>
                </>
              )}
              {backlit && (
                <rect x="44" y="10" width="172" height="12" rx="4" fill="#fef08a" stroke="#f59e0b" />
              )}
            </svg>
          </div>

          <div className="light-toggles">
            <button type="button" className={`chip${keyOn ? " is-active" : ""}`} onClick={() => setKeyOn((v) => !v)}>
              主光 Key {keyOn ? "开" : "关"}
            </button>
            <button type="button" className={`chip${fillOn ? " is-active" : ""}`} onClick={() => setFillOn((v) => !v)}>
              辅光 Fill {fillOn ? "开" : "关"}
            </button>
            <button type="button" className={`chip${rimOn ? " is-active" : ""}`} onClick={() => setRimOn((v) => !v)}>
              轮廓光 Rim {rimOn ? "开" : "关"}
            </button>
            <button type="button" className={`chip${topOn ? " is-active" : ""}`} onClick={() => setTopOn((v) => !v)}>
              教室顶灯 {topOn ? "开" : "关"}
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>{verdict}</p>
        </div>
      </div>
    </section>
  );
}

// === 4. 第 06 章：电平表 + 选麦诊断 + 采访问法 ===
export function AudioInterviewLab() {
  const [levelMode, setLevelMode] = useState<"low" | "good" | "clip">("good");
  const [micScene, setMicScene] = useState(micScenarios[0].id);
  const [micType, setMicType] = useState<"lav" | "shotgun" | "builtin">("lav");
  const [rwIdx, setRwIdx] = useState(0);

  const meterRef = useRef<HTMLDivElement>(null);
  const rwRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = meterRef.current;
    if (!el) return;
    const targetCount = levelMode === "low" ? 6 : levelMode === "good" ? 16 : 24;
    const ctx = gsap.context(() => {
      const animateLane = (nodes: NodeListOf<Element>, offset: number) => {
        nodes.forEach((node, i) => {
          const lit = i < targetCount;
          gsap.killTweensOf(node);
          if (!lit) gsap.to(node, { opacity: 0.16, duration: 0.15 });
          else {
            gsap.fromTo(
              node,
              { opacity: i > targetCount - 5 ? 0.35 : 0.92 },
              {
                opacity: 1,
                duration: 0.18 + ((i + offset) % 4) * 0.08,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: (i * 0.025 + offset * 0.04) % 0.3,
              },
            );
          }
        });
      };
      animateLane(el.querySelectorAll(".led-l"), 0);
      animateLane(el.querySelectorAll(".led-r"), 2);
    }, meterRef);
    return () => ctx.revert();
  }, [levelMode]);

  useEffect(() => {
    if (!rwRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(rwRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" });
    }, rwRef);
    return () => ctx.revert();
  }, [rwIdx]);

  const ledClass = (i: number) => (i < 15 ? "is-g" : i < 20 ? "is-y" : "is-r");
  const rw = interviewRewrites[rwIdx];
  const sc = micScenarios.find((s) => s.id === micScene) ?? micScenarios[0];
  const score = sc.scores[micType];

  return (
    <>
      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">电平参考</span>
            <h3>戴耳机盯紧 -12 dB 左右</h3>
          </div>
        </div>
        <div className="chip-row">
          <button type="button" className={`chip${levelMode === "low" ? " is-active" : ""}`} onClick={() => setLevelMode("low")}>太小 (-36 dB)</button>
          <button type="button" className={`chip${levelMode === "good" ? " is-active" : ""}`} onClick={() => setLevelMode("good")}>合适 (-12 dB)</button>
          <button type="button" className={`chip${levelMode === "clip" ? " is-active" : ""}`} onClick={() => setLevelMode("clip")}>爆音 (0 dB)</button>
        </div>

        <div ref={meterRef} className="audio-meter-card">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, opacity: 0.85 }}>
            <span>立体声监听电平</span>
            <span style={{ color: levelMode === "clip" ? "#f87171" : levelMode === "good" ? "#4ade80" : "#fbbf24" }}>
              {levelMode === "clip" ? "削波破音，后期难修" : levelMode === "good" ? "清楚稳妥，留有余量" : "增益过低，容易带出底噪"}
            </span>
          </div>
          <div className="meter-bars-wrap">
            <div className="meter-bar-line">
              <span>L</span>
              <div className="meter-leds">
                {Array.from({ length: 24 }, (_, i) => <span key={`l-${i}`} className={`meter-led led-l ${ledClass(i)}`} />)}
              </div>
              <span>{levelMode === "low" ? "-36 dB" : levelMode === "good" ? "-12 dB" : "0.0 dB"}</span>
            </div>
            <div className="meter-bar-line">
              <span>R</span>
              <div className="meter-leds">
                {Array.from({ length: 24 }, (_, i) => <span key={`r-${i}`} className={`meter-led led-r ${ledClass(i)}`} />)}
              </div>
              <span>{levelMode === "low" ? "-38 dB" : levelMode === "good" ? "-13 dB" : "0.0 dB"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">选麦练习</span>
            <h3>不同现场用哪种麦？</h3>
          </div>
        </div>
        <div className="chip-row" style={{ marginBottom: 10 }}>
          {micScenarios.map((s) => (
            <button key={s.id} type="button" className={`chip${micScene === s.id ? " is-active" : ""}`} onClick={() => setMicScene(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="chip-row">
          {(
            [
              ["lav", "无线领夹麦"],
              ["shotgun", "枪式指向麦"],
              ["builtin", "机身自带麦"],
            ] as const
          ).map(([id, lbl]) => (
            <button key={id} type="button" className={`chip${micType === id ? " is-active" : ""}`} onClick={() => setMicType(id)}>
              {lbl}
            </button>
          ))}
        </div>
        <div className="mic-bars">
          <div className="meter-row">
            <span>人声清晰度</span>
            <div className="meter-track"><i style={{ left: 0, width: `${score.voice}%`, transition: "width 0.35s ease" }} className="m-voice" /></div>
            <b>{score.voice}%</b>
          </div>
          <div className="meter-row">
            <span>风噪 / 回声</span>
            <div className="meter-track"><i style={{ left: 0, width: `${score.noise}%`, background: score.noise > 50 ? "#ef4444" : "#94a3b8", transition: "width 0.35s ease" }} /></div>
            <b>{score.noise}%</b>
          </div>
        </div>
        <p className="tool-sub" style={{ marginTop: 12, marginBottom: 0 }}>{score.msg}</p>
      </section>

      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">采访问法对比</span>
            <h3>把宽泛问题换成具体的事</h3>
          </div>
        </div>
        <div className="chip-row">
          {interviewRewrites.map((_, i) => (
            <button key={i} type="button" className={`chip${rwIdx === i ? " is-active" : ""}`} onClick={() => setRwIdx(i)}>
              例 0{i + 1}
            </button>
          ))}
        </div>
        <div ref={rwRef} className="rewrite-box">
          <div className="rewrite-card is-bad">
            <span>容易问出套话</span>
            <strong>“{rw.bad}”</strong>
            <p>{rw.why}</p>
          </div>
          <div className="rewrite-card is-good">
            <span>可以这样改</span>
            <strong>“{rw.good}”</strong>
            <p>{rw.followup}</p>
          </div>
        </div>
      </section>
    </>
  );
}

// === 5. 第 08 章：J-Cut 时间轴 & 短片结构排片台 ===
type StoryBlock = {
  id: string;
  label: string;
  dur: string;
  img: string;
  note: string;
};

const blocksMap: Record<string, StoryBlock> = {
  open: { id: "open", label: "全景交代", dur: "10s", img: imgWide, note: "交代活动场地和人数" },
  peak: { id: "peak", label: "核心动作", dur: "15s", img: imgDetail, note: "揭牌 / 签字关键一幕" },
  quote: { id: "quote", label: "简短采访", dur: "20s", img: imgAudience, note: "一句实在的同学感受" },
  end: { id: "end", label: "反响收尾", dur: "15s", img: imgWide, note: "观众鼓掌与散场空镜" },
};

export function EditingVisualLab({ embed = false }: { embed?: boolean }) {
  const [cutType, setCutType] = useState<"hard" | "jcut" | "lcut">("jcut");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [order, setOrder] = useState<string[]>(["open", "peak", "quote", "end"]);

  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const stopPlay = () => {
    tweenRef.current?.kill();
    tweenRef.current = null;
    setPlaying(false);
  };

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      stopPlay();
      return;
    }
    const proxy = { t: progress >= 0.99 ? 0 : progress };
    setPlaying(true);
    tweenRef.current = gsap.to(proxy, {
      t: 1,
      duration: 5 * (1 - proxy.t),
      ease: "none",
      onUpdate() {
        setProgress(proxy.t);
      },
      onComplete() {
        setPlaying(false);
      },
    });
  };

  function swapLeft(i: number) {
    if (i <= 0) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[i - 1], next[i]] = [next[i], next[i - 1]];
      return next;
    });
  }

  const audioCut = cutType === "jcut" ? 0.34 : cutType === "lcut" ? 0.66 : 0.5;
  const showingSecondShot = progress >= 0.5;
  const hearingSecondVoice = progress >= audioCut;
  const isHookFirst = order[0] === "peak" || order[0] === "quote";

  return (
    <>
      <section className={embed ? "" : "tool-card"}>
        {!embed && (
          <div className="tool-head">
            <div>
              <span className="eyebrow">时间轴演示</span>
              <h3>J-Cut / L-Cut 与硬切的区别</h3>
            </div>
          </div>
        )}

        <div className="chip-row">
          <button type="button" className={`chip${cutType === "hard" ? " is-active" : ""}`} onClick={() => { stopPlay(); setCutType("hard"); setProgress(0); }}>硬切</button>
          <button type="button" className={`chip${cutType === "jcut" ? " is-active" : ""}`} onClick={() => { stopPlay(); setCutType("jcut"); setProgress(0); }}>J-Cut（声音先行）</button>
          <button type="button" className={`chip${cutType === "lcut" ? " is-active" : ""}`} onClick={() => { stopPlay(); setCutType("lcut"); setProgress(0); }}>L-Cut（声音延后）</button>
          <button type="button" className="btn-primary" style={{ padding: "6px 16px", fontSize: 13 }} onClick={togglePlay}>
            {playing ? "暂停" : "播放演示"}
          </button>
        </div>

        <div className="lab-viewport">
          <img className="lab-photo" src={showingSecondShot ? imgDetail : imgAudience} alt={showingSecondShot ? "舞台签字特写" : "报告厅学生听讲"} />
          <div className="lab-hud">
            <span className="hud-pill mono">V1: {showingSecondShot ? "签字特写" : "听众反应"}</span>
            <span className={`hud-pill ${cutType === "hard" ? "" : "is-good"}`}>
              A1: {hearingSecondVoice ? "下一句人声" : "上一句人声"}
            </span>
          </div>
          <div className="jcut-caption">
            {hearingSecondVoice ? "“接下来进入揭牌环节……”" : "“……现场坐满了来参展的同学”"}
          </div>
        </div>

        <div className="timeline-box">
          <div className="tl-row">
            <span className="tl-lbl">V1</span>
            <div className="tl-lane">
              <div className="tl-clip v1-a" style={{ left: "0%", width: "50%" }}>听众反应镜头</div>
              <div className="tl-clip v1-b" style={{ left: "50%", width: "50%" }}>签字特写镜头</div>
            </div>
          </div>
          <div className="tl-row">
            <span className="tl-lbl">A1</span>
            <div className="tl-lane">
              <div className="tl-clip a1-a" style={{ left: "0%", width: `${audioCut * 100}%` }}>上一句人声</div>
              <div className="tl-clip a1-b" style={{ left: `${audioCut * 100}%`, width: `${(1 - audioCut) * 100}%` }}>下一句人声</div>
            </div>
          </div>
          <div className="tl-playhead-track">
            <div className="tl-playhead" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>

        <p className="tool-sub" style={{ marginTop: 10, marginBottom: 0 }}>
          {cutType === "jcut"
            ? "J-Cut：还在看听众画面时，下一句说话声提前半秒进来，过渡更自然。"
            : cutType === "lcut"
              ? "L-Cut：话还没说完，画面先切到特写或空镜，声音托住前后两个镜头。"
              : "硬切：画面和声音在同一帧切换，适合节奏紧凑的快讯。"}
        </p>
      </section>

      {!embed && (
        <section className="tool-card">
          <div className="tool-head">
            <div>
              <span className="eyebrow">结构排片</span>
              <h3>同样四段素材，换个顺序感觉完全不同</h3>
            </div>
          </div>
          <div className="chip-row">
            <button type="button" className={`chip${!isHookFirst ? " is-active" : ""}`} onClick={() => setOrder(["open", "peak", "quote", "end"])}>
              按时间顺序讲（公众号常用）
            </button>
            <button type="button" className={`chip${isHookFirst ? " is-active" : ""}`} onClick={() => setOrder(["peak", "open", "quote", "end"])}>
              开头先亮重点（抖音常用）
            </button>
          </div>
          <div className="block-grid">
            {order.map((id, i) => {
              const b = blocksMap[id];
              return (
                <div key={id} className="story-block">
                  <img src={b.img} alt={b.label} />
                  <div className="story-block-meta">
                    <span className="mono">{String(i + 1).padStart(2, "0")} · {b.dur}</span>
                    <strong>{b.label}</strong>
                    <small>{b.note}</small>
                    {i > 0 && (
                      <button type="button" className="btn-ghost" style={{ marginTop: 6, padding: "3px 9px", fontSize: 12 }} onClick={() => swapLeft(i)}>
                        ← 前移
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="tool-sub" style={{ marginTop: 10, marginBottom: 0 }}>
            {isHookFirst
              ? "开头先把核心动作或金句放出来，再接全景交代，手机端更容易留住人。"
              : "按事情发生的先后顺序讲，正式、稳妥，适合公众号和大屏新闻稿。"}
          </p>
        </section>
      )}
    </>
  );
}
