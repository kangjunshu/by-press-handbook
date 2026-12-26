import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { interviewRewrites } from "./content";

gsap.registerPlugin(Draggable);

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgAudience = `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`;

// === 1. 第 2 章：GSAP 真图参数实验室（50Hz 频闪 / Draggable Log 卷帘 / 白平衡） ===
export function CameraVisualLab({
  embedTab,
}: {
  embedTab?: "flicker" | "log" | "wb";
}) {
  const [tab, setTab] = useState<"flicker" | "log" | "wb">(embedTab ?? "flicker");
  const [shutterBad, setShutterBad] = useState(true);
  const [wb, setWb] = useState<"3200" | "4300" | "5600" | "7200" | "awb">("5600");
  const [splitPct, setSplitPct] = useState(50);

  const rootRef = useRef<HTMLDivElement>(null);
  const flickerRef = useRef<HTMLDivElement>(null);
  const wbImgRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);

  const activeTab = embedTab ?? tab;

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
        onThrowUpdate() {
          apply(this.x);
        },
      });

      const onResize = () => {
        const w = stage.clientWidth || 1;
        const nextX = (w * 50) / 100;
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

  return (
    <section ref={rootRef} className={embedTab ? "" : "tool-card"}>
      {!embedTab && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">GSAP 真图实验</span>
            <h3>参数一改，画面马上长什么样？</h3>
          </div>
        </div>
      )}

      {!embedTab && (
        <div className="chip-row">
          <button
            type="button"
            className={`chip${activeTab === "flicker" ? " is-active" : ""}`}
            onClick={() => setTab("flicker")}
          >
            50Hz 频闪对比
          </button>
          <button
            type="button"
            className={`chip${activeTab === "log" ? " is-active" : ""}`}
            onClick={() => setTab("log")}
          >
            Log 灰片卷帘
          </button>
          <button
            type="button"
            className={`chip${activeTab === "wb" ? " is-active" : ""}`}
            onClick={() => setTab("wb")}
          >
            白平衡色温偏移
          </button>
        </div>
      )}

      {activeTab === "flicker" && (
        <>
          <div className="lab-viewport">
            <img className="lab-photo" src={imgWide} alt="报告厅 LED 舞台实拍示意" />
            <div ref={flickerRef} className="flicker-layer" />
            <div className="lab-hud">
              <span className="hud-pill mono">4K · 25/30fps · {shutterBad ? "1/60s" : "1/50s"}</span>
              <span className={`hud-pill ${shutterBad ? "is-bad" : "is-good"}`}>
                {shutterBad ? "横条滚动频闪" : "画面干净无频闪"}
              </span>
            </div>
          </div>
          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            <button
              type="button"
              className={`chip${shutterBad ? " is-active" : ""}`}
              onClick={() => setShutterBad(true)}
            >
              1/60s（翻车示范）
            </button>
            <button
              type="button"
              className={`chip${!shutterBad ? " is-active" : ""}`}
              onClick={() => setShutterBad(false)}
            >
              1/50s（国内 50Hz 稳妥）
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            {shutterBad
              ? "国内交流电是 50Hz，用 1/60s 或 1/125s 拍 LED 大屏与日光灯，屏幕会出现不断滚动的黑横条。"
              : "切到 1/50s（或 1/100s），试录 5 秒回放确认横条消失再正式开拍。"}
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
              <span className="hud-pill mono">V-Log / S-Log3 · 拖动中线对比 ({splitPct}%)</span>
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
            灰片靠“先拍平、再套还原 LUT”留住高光细节。当天就要急出的公众号活动，直接开标准色彩模式最保险。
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
                {wb === "5600"
                  ? "肤色自然"
                  : wb === "3200"
                    ? "偏暖发黄"
                    : wb === "4300"
                      ? "微暖室内"
                      : wb === "7200"
                        ? "偏冷发蓝"
                        : "切 PPT 就变色"}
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
                ["awb", "AWB 乱飘"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`chip${wb === k ? " is-active" : ""}`}
                onClick={() => setWb(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            自动白平衡（AWB）在舞台换灯、PPT 切页时会疯狂变色，整场活动务必手动锁死一个固定 K 值。
          </p>
        </>
      )}
    </section>
  );
}

// === 2. 第 3 章：五景别取景框 & 180° 轴线俯视舞台 ===
const shots = [
  { id: "wide", label: "全景", src: imgWide, scale: 1, origin: "50% 50%", pos: "50% 50%", desc: "交代场地规模和主视觉，开场 3 秒定调。" },
  { id: "mid", label: "中景", src: imgWide, scale: 1.72, origin: "32% 52%", pos: "32% 52%", desc: "交代主讲人和讲台关系，主体占比最稳。" },
  { id: "close", label: "近景", src: imgAudience, scale: 1.48, origin: "68% 38%", pos: "68% 38%", desc: "拍出说话或聆听的表情，眼睛落上三分线。" },
  { id: "detail", label: "特写", src: imgDetail, scale: 1.18, origin: "40% 56%", pos: "40% 56%", desc: "手部签字、证书印章，剪辑藏跳切神器。" },
  { id: "react", label: "反应镜头", src: imgAudience, scale: 1, origin: "50% 50%", pos: "50% 50%", desc: "台下记笔记、点头笑脸，垫在发言之间最活。" },
] as const;

export function FramingAndAxisLab({
  embedTab,
}: {
  embedTab?: "framing" | "axis";
}) {
  const [tab, setTab] = useState<"framing" | "axis">(embedTab ?? "framing");
  const [shotIdx, setShotIdx] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [badHeadroom, setBadHeadroom] = useState(false);
  const [camPos, setCamPos] = useState<"A" | "B" | "C">("A");

  const rootRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const camMarkerRef = useRef<SVGGElement>(null);

  const activeTab = embedTab ?? tab;
  const currentShot = shots[shotIdx];

  useEffect(() => {
    if (activeTab !== "framing" || !photoRef.current) return;
    const ctx = gsap.context(() => {
      const yShift = badHeadroom ? 18 : 0;
      gsap.to(photoRef.current, {
        scale: currentShot.scale,
        transformOrigin: currentShot.origin,
        yPercent: yShift,
        duration: 0.55,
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
        duration: 0.55,
        ease: "power3.out",
      });
    }, rootRef);
    return () => ctx.revert();
  }, [activeTab, camPos]);

  return (
    <section ref={rootRef} className={embedTab ? "" : "tool-card"}>
      {!embedTab && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">GSAP 真图与几何实验</span>
            <h3>五景别取景器 & 180° 轴线演练</h3>
          </div>
        </div>
      )}

      {!embedTab && (
        <div className="chip-row">
          <button
            type="button"
            className={`chip${activeTab === "framing" ? " is-active" : ""}`}
            onClick={() => setTab("framing")}
          >
            景别与留头空间
          </button>
          <button
            type="button"
            className={`chip${activeTab === "axis" ? " is-active" : ""}`}
            onClick={() => setTab("axis")}
          >
            180° 轴线不跳轴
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
              <span>{badHeadroom ? "⚠ 留头太多（太空）" : "留头空间参考线"}</span>
            </div>
            <div className="viewfinder-corners" />
            <div className="lab-hud">
              <span className="hud-pill mono">景别 · {currentShot.label}</span>
              <span className={`hud-pill ${badHeadroom ? "is-bad" : "is-good"}`}>
                {badHeadroom ? "构图偏下，头顶空半堵墙" : "眼睛落上三分线附近"}
              </span>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: 14, marginBottom: 8 }}>
            {shots.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={`chip${shotIdx === i ? " is-active" : ""}`}
                onClick={() => setShotIdx(i)}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              className={`chip${showGrid ? " is-active" : ""}`}
              onClick={() => setShowGrid((v) => !v)}
            >
              九宫格
            </button>
            <button
              type="button"
              className={`chip${badHeadroom ? " is-active" : ""}`}
              onClick={() => setBadHeadroom((v) => !v)}
            >
              {badHeadroom ? "恢复正确留头" : "模拟留头过空"}
            </button>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>{currentShot.desc}</p>
        </>
      )}

      {activeTab === "axis" && (
        <>
          <div className="axis-grid">
            <div className="axis-stage" aria-label="180度轴线俯视舞台">
              <svg viewBox="0 0 480 280">
                {/* 180 line */}
                <line x1="40" y1="126" x2="440" y2="126" stroke="#2196f3" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.65" />
                <text x="240" y="92" textAnchor="middle" fill="#2196f3" fontSize="11.5" fontFamily="DM, sans-serif">180° 轴线（同一侧拍摄不跳轴）</text>

                {/* Safe zone shading */}
                <rect x="40" y="126" width="400" height="106" fill="rgba(33,150,243,0.06)" rx="8" />
                <text x="240" y="252" textAnchor="middle" fill="#636c78" fontSize="11">安全拍摄区（机位 A / B）</text>
                <text x="120" y="42" textAnchor="middle" fill="#c02626" fontSize="11">越轴危险区（机位 C）</text>

                {/* Subject 1 & Subject 2 */}
                <circle cx="170" cy="126" r="20" fill="#1e293b" />
                <text x="170" y="130" textAnchor="middle" fill="#fff" fontSize="11">嘉宾</text>
                <circle cx="310" cy="126" r="20" fill="#0284c7" />
                <text x="310" y="130" textAnchor="middle" fill="#fff" fontSize="11">记者</text>

                {/* Fixed markers */}
                <text x="135" y="220" textAnchor="middle" fill="#636c78" fontSize="10">机位 A</text>
                <text x="345" y="220" textAnchor="middle" fill="#636c78" fontSize="10">机位 B</text>
                <text x="320" y="34" textAnchor="middle" fill="#c02626" fontSize="10">机位 C（越轴）</text>

                {/* Animated GSAP Camera */}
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
                  <strong>{camPos === "C" ? "也朝右看！" : "朝左看"}</strong>
                </div>
              </div>
              <p className="tool-sub" style={{ marginBottom: 0 }}>
                {camPos === "C"
                  ? "⚠ 越轴翻车：两镜头接起来两人都朝右看，观众会以为他们在看同一堵墙，而不是在对话。"
                  : camPos === "B"
                    ? "✓ 标准正反打：待在轴线同一侧，视线一左一右自然接上，丝滑好懂。"
                    : "✓ 主视角建立：先用机位 A 定住两个人的位置和视线关系。"}
              </p>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: 14, marginBottom: 0 }}>
            <button type="button" className={`chip${camPos === "A" ? " is-active" : ""}`} onClick={() => setCamPos("A")}>
              机位 A（主拍）
            </button>
            <button type="button" className={`chip${camPos === "B" ? " is-active" : ""}`} onClick={() => setCamPos("B")}>
              机位 B（反打 · 合规）
            </button>
            <button type="button" className={`chip${camPos === "C" ? " is-active" : ""}`} onClick={() => setCamPos("C")}>
              机位 C（越轴 · 翻车）
            </button>
          </div>
        </>
      )}
    </section>
  );
}

// === 3. 第 5 章：GSAP 实时电平表模拟 & 采访提问改造器 ===
export function AudioInterviewLab() {
  const [levelMode, setLevelMode] = useState<"low" | "good" | "clip">("good");
  const [rwIdx, setRwIdx] = useState(0);
  const meterRef = useRef<HTMLDivElement>(null);
  const rwRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = meterRef.current;
    if (!el) return;
    const targetCount = levelMode === "low" ? 6 : levelMode === "good" ? 16 : 24;
    const ctx = gsap.context(() => {
      const ledsL = el.querySelectorAll(".led-l");
      const ledsR = el.querySelectorAll(".led-r");
      const animateLane = (nodes: NodeListOf<Element>, offset: number) => {
        nodes.forEach((node, i) => {
          const lit = i < targetCount;
          gsap.killTweensOf(node);
          if (!lit) {
            gsap.to(node, { opacity: 0.16, duration: 0.15 });
          } else {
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
      animateLane(ledsL, 0);
      animateLane(ledsR, 2);
    }, meterRef);
    return () => ctx.revert();
  }, [levelMode]);

  useEffect(() => {
    if (!rwRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rwRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
      );
    }, rwRef);
    return () => ctx.revert();
  }, [rwIdx]);

  const ledClass = (i: number) => (i < 15 ? "is-g" : i < 20 ? "is-y" : "is-r");
  const rw = interviewRewrites[rwIdx];

  return (
    <>
      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">GSAP 实时模拟</span>
            <h3>盯紧耳机和电平表：-12 dB 是黄金区</h3>
          </div>
        </div>
        <div className="chip-row">
          <button type="button" className={`chip${levelMode === "low" ? " is-active" : ""}`} onClick={() => setLevelMode("low")}>
            太小 (-36 dB)
          </button>
          <button type="button" className={`chip${levelMode === "good" ? " is-active" : ""}`} onClick={() => setLevelMode("good")}>
            标准 (-12 dB)
          </button>
          <button type="button" className={`chip${levelMode === "clip" ? " is-active" : ""}`} onClick={() => setLevelMode("clip")}>
            爆音 (0 dB 削波)
          </button>
        </div>

        <div ref={meterRef} className="audio-meter-card">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, opacity: 0.85 }}>
            <span>立体声监听电平</span>
            <span style={{ color: levelMode === "clip" ? "#f87171" : levelMode === "good" ? "#4ade80" : "#fbbf24" }}>
              {levelMode === "clip" ? "PEAK 爆音红灯！无法挽救" : levelMode === "good" ? "清晰稳妥 · 留有余量" : "底噪风险高 · 增益太低"}
            </span>
          </div>
          <div className="meter-bars-wrap">
            <div className="meter-bar-line">
              <span>L</span>
              <div className="meter-leds">
                {Array.from({ length: 24 }, (_, i) => (
                  <span key={`l-${i}`} className={`meter-led led-l ${ledClass(i)}`} />
                ))}
              </div>
              <span>{levelMode === "low" ? "-36 dB" : levelMode === "good" ? "-12 dB" : "0.0 dB"}</span>
            </div>
            <div className="meter-bar-line">
              <span>R</span>
              <div className="meter-leds">
                {Array.from({ length: 24 }, (_, i) => (
                  <span key={`r-${i}`} className={`meter-led led-r ${ledClass(i)}`} />
                ))}
              </div>
              <span>{levelMode === "low" ? "-38 dB" : levelMode === "good" ? "-13 dB" : "0.0 dB"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">采访提问改造</span>
            <h3>别再问“你有什么感受”了</h3>
          </div>
        </div>
        <div className="chip-row">
          {interviewRewrites.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`chip${rwIdx === i ? " is-active" : ""}`}
              onClick={() => setRwIdx(i)}
            >
              案例 0{i + 1}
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
            <span>换成这句马上有人味</span>
            <strong>“{rw.good}”</strong>
            <p>{rw.followup}</p>
          </div>
        </div>
      </section>
    </>
  );
}

// === 4. 第 7 章：GSAP J-Cut / L-Cut / 硬切动画时间轴 ===
export function EditingVisualLab({ embed = false }: { embed?: boolean }) {
  const [cutType, setCutType] = useState<"hard" | "jcut" | "lcut">("jcut");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const laneRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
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
    const lane = laneRef.current;
    const head = playheadRef.current;
    if (!lane || !head) return;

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

  // Visual cut point is always 0.50; audio cut shifts depending on edit style
  const audioCut = cutType === "jcut" ? 0.34 : cutType === "lcut" ? 0.66 : 0.5;
  const showingSecondShot = progress >= 0.5;
  const hearingSecondVoice = progress >= audioCut;

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">GSAP 时间轴演示</span>
            <h3>一眼看懂 J-Cut / L-Cut 为什么比硬切顺滑</h3>
          </div>
        </div>
      )}

      <div className="chip-row">
        <button
          type="button"
          className={`chip${cutType === "hard" ? " is-active" : ""}`}
          onClick={() => {
            stopPlay();
            setCutType("hard");
            setProgress(0);
          }}
        >
          硬切（音画同切）
        </button>
        <button
          type="button"
          className={`chip${cutType === "jcut" ? " is-active" : ""}`}
          onClick={() => {
            stopPlay();
            setCutType("jcut");
            setProgress(0);
          }}
        >
          J-Cut（声音先行）
        </button>
        <button
          type="button"
          className={`chip${cutType === "lcut" ? " is-active" : ""}`}
          onClick={() => {
            stopPlay();
            setCutType("lcut");
            setProgress(0);
          }}
        >
          L-Cut（声音延后）
        </button>
        <button type="button" className="btn-primary" style={{ padding: "6px 16px", fontSize: 13 }} onClick={togglePlay}>
          {playing ? "暂停" : "播放演练"}
        </button>
      </div>

      <div className="lab-viewport">
        <img
          className="lab-photo"
          src={showingSecondShot ? imgDetail : imgAudience}
          alt={showingSecondShot ? "舞台签字特写" : "报告厅学生听讲"}
        />
        <div className="lab-hud">
          <span className="hud-pill mono">
            V1: {showingSecondShot ? "签字特写" : "听众反应"}
          </span>
          <span className={`hud-pill ${cutType === "hard" ? "" : "is-good"}`}>
            A1: {hearingSecondVoice ? "“接下来进入揭牌环节”" : "“同学们认真记着笔记”"}
          </span>
        </div>
        <div className="jcut-caption">
          {hearingSecondVoice
            ? "“接下来进入揭牌环节……”"
            : "“……现场坐满了来参展的同学”"}
        </div>
      </div>

      <div className="timeline-box">
        <div className="tl-row">
          <span className="tl-lbl">V1</span>
          <div ref={laneRef} className="tl-lane">
            <div className="tl-clip v1-a" style={{ left: "0%", width: "50%" }}>听众反应镜头</div>
            <div className="tl-clip v1-b" style={{ left: "50%", width: "50%" }}>签字特写镜头</div>
          </div>
        </div>
        <div className="tl-row">
          <span className="tl-lbl">A1</span>
          <div className="tl-lane">
            <div className="tl-clip a1-a" style={{ left: "0%", width: `${audioCut * 100}%` }}>环境/上一句人声</div>
            <div className="tl-clip a1-b" style={{ left: `${audioCut * 100}%`, width: `${(1 - audioCut) * 100}%` }}>下一句人声先行/延续</div>
          </div>
        </div>
        <div className="tl-playhead-track">
          <div
            ref={playheadRef}
            className="tl-playhead"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
      </div>

      <p className="tool-sub" style={{ marginTop: 10, marginBottom: 0 }}>
        {cutType === "jcut"
          ? "J-Cut：观众还在看听众反应时，下一段讲话声先提前半秒进来，画面再切过去，丝滑自然。"
          : cutType === "lcut"
            ? "L-Cut：上一句讲话还没说完，画面已经切到签字特写或空镜，声音托住过渡不生硬。"
            : "硬切：画面和声音在同一个点同时切换，新闻快节奏常用，但连续用容易显得碎。"}
      </p>
    </section>
  );
}
