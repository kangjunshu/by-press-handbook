import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const BASE = import.meta.env.BASE_URL;
const imgWide = `${BASE}assets/scenes/stage-wide.webp`;
const imgDetail = `${BASE}assets/scenes/stage-detail.webp`;
const imgAudience = `${BASE}assets/scenes/audience-reaction.webp`;

// === 1. 第 12 章：达芬奇 5 节点色彩树 + 实时 Canvas 示波器 ===
type NodeId = "nr" | "cst" | "prim" | "wb" | "look";

const nodeDefs: { id: NodeId; idx: string; label: string; desc: string }[] = [
  { id: "nr", idx: "01", label: "降噪/预处理", desc: "高 ISO 暗场素材先做轻度降噪，平时保持关闭省算力。" },
  { id: "cst", idx: "02", label: "CST V-Log→709", desc: "Panasonic V-Gamut / V-Log → Rec.709 / Gamma 2.4，灰片恢复正常反差。" },
  { id: "prim", idx: "03", label: "一级曝光对比", desc: "微调 Lift / Gamma / Gain 与对比度，让波形分布覆盖健康范围。" },
  { id: "wb", idx: "04", label: "肤色白平衡", desc: "修正冷暖偏色，确保白墙与黑衣的 RGB 分量图三通道齐平。" },
  { id: "look", idx: "05", label: "风格 Look", desc: "克制的冷暖倾向或轻反差收尾，新闻片切忌重度套滤镜。" },
];

export function DaVinciNodeLab({ embed = false }: { embed?: boolean }) {
  const [nodes, setNodes] = useState<Record<NodeId, boolean>>({
    nr: false,
    cst: true,
    prim: true,
    wb: true,
    look: false,
  });
  const [scope, setScope] = useState<"waveform" | "parade">("waveform");
  const [tempBias, setTempBias] = useState(0); // -30 cool to +30 warm
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipeRef = useRef<HTMLDivElement>(null);

  const toggleNode = (id: NodeId) => {
    setNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    if (!pipeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".node-btn.is-on",
        { scale: 0.97 },
        { scale: 1, duration: 0.22, ease: "power2.out", stagger: 0.02 },
      );
    }, pipeRef);
    return () => ctx.revert();
  }, [nodes]);

  // Compute CSS filter for live preview
  const contrast = nodes.cst ? (nodes.prim ? 1.14 : 1.0) : 0.62;
  const saturate = nodes.cst ? (nodes.look ? 1.12 : 1.02) : 0.34;
  const brightness = nodes.cst ? (nodes.prim ? 1.04 : 0.96) : 1.08;
  const sepia = nodes.wb ? Math.max(0, tempBias * 0.008) + (nodes.look ? 0.06 : 0) : 0;
  const hue = nodes.wb ? (tempBias < 0 ? tempBias * 0.6 : 0) : 12;
  const blur = nodes.nr ? 0.35 : 0;

  const imgFilter = `contrast(${contrast}) saturate(${saturate}) brightness(${brightness}) sepia(${sepia.toFixed(3)}) hue-rotate(${hue}deg)${blur ? ` blur(${blur}px)` : ""}`;

  // Redraw real Canvas Waveform / RGB Parade
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#05070a";
    ctx.fillRect(0, 0, w, h);

    // Reference IRE grid lines
    ctx.strokeStyle = "rgba(148,163,184,0.16)";
    ctx.lineWidth = 1;
    [0.1, 0.3, 0.5, 0.7, 0.9].forEach((p) => {
      const y = h * p;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });

    const cols = 120;
    const spread = nodes.cst ? (nodes.prim ? 34 : 24) : 9;
    const center = nodes.cst ? (nodes.prim ? 0.48 : 0.52) : 0.46;

    if (scope === "waveform") {
      // Skin guide band (50-70 IRE)
      ctx.fillStyle = "rgba(251,191,36,0.08)";
      ctx.fillRect(0, h * 0.3, w, h * 0.2);

      for (let i = 0; i < cols; i++) {
        const x = (i / cols) * w;
        const base =
          Math.sin(i * 0.11) * 0.08 +
          Math.cos(i * 0.23) * 0.05 +
          (i > 35 && i < 82 ? 0.07 : -0.04);
        for (let k = 0; k < 10; k++) {
          const jitter = ((i * 31 + k * 17) % 100) / 100 - 0.5;
          const v = Math.min(0.96, Math.max(0.04, center + base + jitter * (spread / 100) * 1.4));
          const y = h * (1 - v);
          ctx.fillStyle = nodes.cst ? "rgba(74,222,128,0.45)" : "rgba(148,163,184,0.42)";
          ctx.fillRect(x, y, 2.2, 2.2);
        }
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px monospace";
      ctx.fillText("100", 6, 13);
      ctx.fillText("70 肤色", 6, h * 0.31);
      ctx.fillText("42 灰", 6, h * 0.58);
      ctx.fillText("0", 6, h - 6);
    } else {
      const channels = [
        { name: "R", color: "rgba(248,113,113,0.58)", offset: nodes.wb ? tempBias * 0.0028 : -0.06 },
        { name: "G", color: "rgba(74,222,128,0.52)", offset: nodes.wb ? 0 : 0.05 },
        { name: "B", color: "rgba(96,165,250,0.58)", offset: nodes.wb ? -tempBias * 0.0028 : -0.02 },
      ];
      const segW = w / 3;
      channels.forEach((ch, ci) => {
        const startX = ci * segW;
        for (let i = 0; i < 42; i++) {
          const x = startX + 8 + (i / 42) * (segW - 16);
          const wave = Math.sin(i * 0.28 + ci * 0.1) * 0.08 + ch.offset;
          for (let k = 0; k < 8; k++) {
            const jitter = ((i * 19 + k * 23 + ci * 7) % 100) / 100 - 0.5;
            const v = Math.min(0.95, Math.max(0.05, center + wave + jitter * (spread / 100) * 1.25));
            ctx.fillStyle = ch.color;
            ctx.fillRect(x, h * (1 - v), 2.1, 2.2);
          }
        }
        ctx.fillStyle = ch.color;
        ctx.font = "bold 10px monospace";
        ctx.fillText(ch.name, startX + 10, 14);
      });
    }
  }, [nodes, scope, tempBias]);

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">达芬奇交互</span>
            <h3>标准 5 节点调色树 & 实时示波器</h3>
          </div>
        </div>
      )}

      <div className="davinci-grid">
        <div className="fly-hud">
          <img src={imgWide} alt="达芬奇节点调色预览" style={{ width: "100%", height: "100%", objectFit: "cover", filter: imgFilter, transition: "filter 0.3s ease" }} />
          <div className="fly-top">
            <span className={`hud-pill ${nodes.cst ? "is-good" : "is-bad"}`}>
              {nodes.cst ? "CST: V-Log → Rec.709 已开启" : "未还原灰片 (V-Log 原片)"}
            </span>
          </div>
        </div>

        <div className="scope-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, gap: 6 }}>
            <span style={{ fontSize: 12, color: "#e2e8f0" }}>Scopes 示波器</span>
            <div style={{ display: "flex", gap: 4 }}>
              <button type="button" className={`lcd-param${scope === "waveform" ? " is-selected" : ""}`} onClick={() => setScope("waveform")}>Waveform</button>
              <button type="button" className={`lcd-param${scope === "parade" ? " is-selected" : ""}`} onClick={() => setScope("parade")}>RGB Parade</button>
            </div>
          </div>
          <canvas ref={canvasRef} width={340} height={170} />
          <label style={{ marginTop: 10, fontSize: 12, color: "#94a3b8", display: "grid", gap: 4 }}>
            <span>白平衡偏移（观察 Parade 三通道齐平）：{tempBias > 0 ? `+${tempBias} 暖` : tempBias < 0 ? `${tempBias} 冷` : "0 中性"}</span>
            <input type="range" min={-30} max={30} value={tempBias} onChange={(e) => setTempBias(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div ref={pipeRef} className="node-pipe">
        {nodeDefs.map((n) => (
          <button key={n.id} type="button" className={`node-btn${nodes[n.id] ? " is-on" : ""}`} onClick={() => toggleNode(n.id)}>
            <small>NODE {n.idx} · {nodes[n.id] ? "开" : "关"}</small>
            <strong>{n.label}</strong>
          </button>
        ))}
      </div>

      <p style={{ marginTop: 10, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.65 }}>
        试试先把 <strong>02 CST V-Log→709</strong> 关掉看示波器压缩成扁平灰带；再打开 <strong>03 一级曝光对比</strong> 与 <strong>04 肤色白平衡</strong>，切到 <strong>RGB Parade</strong> 拖滑块把红绿蓝三通道拉齐。
      </p>
    </section>
  );
}

// === 2. 第 13 章：Premiere Pro 代理卡顿对比 + 核心快捷键互动键盘 ===
const prKeys = [
  { key: "V", name: "选择工具", desc: "最常用的默认箭头，负责拖拽片段、改入出点边缘。", pos: 18 },
  { key: "C", name: "剃刀工具", desc: "鼠标变成刀片，点哪剪哪；剪完按 V 切回箭头。", pos: 46 },
  { key: "Ctrl/Cmd+K", name: "播放头处切断", desc: "不用切工具，直接一刀切在蓝色播放头位置。（注意剪映是 Ctrl+B）", pos: 52 },
  { key: "A", name: "向后全选轨道", desc: "点某个片段，把后面整条时间线所有镜头整体往右挪腾位置。", pos: 64 },
  { key: "B", name: "波纹编辑", desc: "缩短或拉长一个镜头时，后面所有片段自动贴上来不留黑缝。", pos: 34 },
  { key: "J / K / L", name: "倒放/停/快进", desc: "连按两次 L 可 2 倍速快速审素材，不用鼠标一直点播放键。", pos: 72 },
  { key: "I / O", name: "入点 / 出点", desc: "在源监视器截好你要的 4 秒再拖进时间线，省得进来再砍。", pos: 26 },
  { key: "Ctrl/Cmd+M", name: "导出媒体", desc: "打开渲染导出面板，PR 会自动调用 4K 原片而非低清代理输出。", pos: 88 },
];

export function PremiereFlowLab() {
  const [tab, setTab] = useState<"proxy" | "keys">("proxy");
  const [proxyOn, setProxyOn] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [activeKey, setActiveKey] = useState(prKeys[2]);
  const [playX, setPlayX] = useState(12);

  useEffect(() => {
    if (tab !== "proxy" || !playing) return;
    const ms = proxyOn ? 40 : 185;
    const step = proxyOn ? 1.4 : 4.2;
    const t = window.setInterval(() => {
      setPlayX((x) => (x + step > 98 ? 2 : x + step));
    }, ms);
    return () => window.clearInterval(t);
  }, [tab, playing, proxyOn]);

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">PR 交互</span>
          <h3>4K 代理流畅度对比 & PR 核心快捷键键盘</h3>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 12 }}>
        <button type="button" className={`chip${tab === "proxy" ? " is-active" : ""}`} onClick={() => setTab("proxy")}>Proxy 代理流畅度</button>
        <button type="button" className={`chip${tab === "keys" ? " is-active" : ""}`} onClick={() => setTab("keys")}>PR 核心快捷键</button>
      </div>

      {tab === "proxy" ? (
        <div className="pr-play-track">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                className="chip"
                onClick={() => setProxyOn((v) => !v)}
                style={{
                  background: proxyOn ? "#2563eb" : "rgba(255,255,255,0.08)",
                  color: "#fff",
                  borderColor: proxyOn ? "#60a5fa" : "rgba(255,255,255,0.22)",
                }}
              >
                {proxyOn ? "切换代理：已开启（蓝灯）" : "切换代理：未开启（直剪 4K）"}
              </button>
              <button type="button" className="lcd-param" onClick={() => setPlaying((v) => !v)}>
                {playing ? "暂停" : "播放"}
              </button>
            </div>
            <span style={{ fontFamily: "PuHui, monospace", fontSize: 12.5, color: proxyOn ? "#4ade80" : "#fb923c" }}>
              {proxyOn ? "ProRes Proxy · 30.0 fps 流畅（0 丢帧）" : "4K 10bit HEVC · ~11 fps 掉帧卡顿"}
            </span>
          </div>
          <div className="pr-bar">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="pr-clip" />)}
            <div className="pr-playhead" style={{ left: `${playX}%` }} />
          </div>
          <p style={{ marginTop: 10, fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
            点亮蓝色「切换代理」按钮后，时间线改读低码率 ProRes Proxy 帧内编码，轻薄本也能拖动顺滑；<strong>按下导出时 PR 会自动读取 4K 高清原片渲染。</strong>
          </p>
        </div>
      ) : (
        <>
          <div className="pr-key-grid">
            {prKeys.map((k) => (
              <button key={k.key} type="button" className={`pr-keycap${activeKey.key === k.key ? " is-active" : ""}`} onClick={() => setActiveKey(k)}>
                <kbd>{k.key}</kbd>
                <span>{k.name}</span>
              </button>
            ))}
          </div>
          <div className="pr-play-track">
            <div className="pr-bar">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="pr-clip" style={{ opacity: i === 2 ? 1 : 0.72 }} />)}
              <div className="pr-playhead" style={{ left: `${activeKey.pos}%`, transition: "left 0.25s ease" }} />
            </div>
            <p style={{ marginTop: 10, fontSize: 13.5, color: "#f1f5f9" }}>
              <strong>{activeKey.key} · {activeKey.name}：</strong>
              <span style={{ color: "#cbd5e1" }}>{activeKey.desc}</span>
            </p>
          </div>
        </>
      )}
    </section>
  );
}

// === 3. 第 14 章：OBS Studio 直播导播台 + Clean HDMI + CBR 体检 + 拍手 Sync Offset ===
export function ObsLiveLab({ embed = false }: { embed?: boolean }) {
  const [scene, setScene] = useState<"stage" | "pip" | "break">("pip");
  const [cleanHdmi, setCleanHdmi] = useState(true);
  const [uploadMbps, setUploadMbps] = useState(12);
  const [bitrateKbps, setBitrateKbps] = useState(5000);
  const [keyframe, setKeyframe] = useState<1 | 2 | 0>(2);
  const [syncOffset, setSyncOffset] = useState(120); // simulated camera lag = 120ms

  const safeLimitKbps = uploadMbps * 1000 * 0.6;
  const isOver = bitrateKbps + 160 > safeLimitKbps;
  const isKeyframeOk = keyframe === 2;

  // Simulated hardware capture lag is 120ms (video arrives later than audio)
  const residualMs = syncOffset - 120; // 0 = exact match
  const syncOk = Math.abs(residualMs) <= 80;

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">OBS 导播模拟</span>
            <h3>Clean HDMI、CBR 码率体检与 Sync Offset 音画对齐</h3>
          </div>
        </div>
      )}

      <div className="chip-row" style={{ marginBottom: 10 }}>
        <button type="button" className={`chip${scene === "stage" ? " is-active" : ""}`} onClick={() => setScene("stage")}>场景：主舞台微单</button>
        <button type="button" className={`chip${scene === "pip" ? " is-active" : ""}`} onClick={() => setScene("pip")}>场景：PPT + 画中画</button>
        <button type="button" className={`chip${scene === "break" ? " is-active" : ""}`} onClick={() => setScene("break")}>场景：中场垫图</button>
        <button
          type="button"
          className={`chip${cleanHdmi ? " is-active" : ""}`}
          onClick={() => setCleanHdmi((v) => !v)}
        >
          Clean HDMI：{cleanHdmi ? "开（干净）" : "关（脏框）"}
        </button>
      </div>

      <div className="obs-stage">
        {scene === "break" ? (
          <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#0f172a,#1e293b)", color: "#e2e8f0", textAlign: "center", padding: 20 }}>
            <div>
              <p style={{ fontSize: 12, letterSpacing: "0.14em", opacity: 0.7 }}>STANDBY</p>
              <strong style={{ fontSize: 22, fontWeight: 500, display: "block", marginTop: 6 }}>活动即将开始 · 请稍候</strong>
              <span style={{ fontSize: 13, opacity: 0.72, display: "block", marginTop: 6 }}>切垫图期间可放心调整台下话筒和机位</span>
            </div>
          </div>
        ) : (
          <>
            <img src={scene === "stage" ? imgWide : imgDetail} alt="OBS 直播预览画面" />
            {scene === "pip" && (
              <div className="obs-pip">
                <img src={imgAudience} alt="演讲者画中画" />
              </div>
            )}
          </>
        )}

        {!cleanHdmi && scene !== "break" && (
          <div className="obs-hdmi-dirty">
            <span style={{ position: "absolute", left: 12, top: 10, background: "rgba(0,0,0,0.55)", padding: "2px 6px" }}>C4K 30p · V-Log · 🔋48%</span>
            <span style={{ position: "absolute", right: 12, top: 10, background: "rgba(0,0,0,0.55)", padding: "2px 6px" }}>AFS · [ + ]</span>
            <div style={{ position: "absolute", left: "40%", top: "36%", width: "20%", height: "26%", border: "1.5px solid #4ade80" }} />
            <span style={{ position: "absolute", left: 12, bottom: 10, background: "rgba(0,0,0,0.55)", padding: "2px 6px" }}>1/50  F2.8  ISO 640  4200K</span>
          </div>
        )}
      </div>

      <div className="obs-metrics-grid">
        <div className="obs-box">
          <strong style={{ fontSize: 13.5, display: "block", marginBottom: 6 }}>CBR 码率 & 关键帧体检</strong>
          <label style={{ fontSize: 12.5, color: "var(--muted)", display: "grid", gap: 3 }}>
            <span>实测上行带宽：{uploadMbps} Mbps（60% 安全线 {Math.round(safeLimitKbps)} kbps）</span>
            <input type="range" min={4} max={25} value={uploadMbps} onChange={(e) => setUploadMbps(Number(e.target.value))} />
          </label>
          <label style={{ fontSize: 12.5, color: "var(--muted)", display: "grid", gap: 3, marginTop: 8 }}>
            <span>OBS CBR 码率：{bitrateKbps} kbps</span>
            <input type="range" min={2000} max={10000} step={500} value={bitrateKbps} onChange={(e) => setBitrateKbps(Number(e.target.value))} />
          </label>
          <div className="chip-row" style={{ marginTop: 8 }}>
            {([2, 1, 0] as const).map((k) => (
              <button key={k} type="button" className={`chip${keyframe === k ? " is-active" : ""}`} style={{ padding: "3px 10px", fontSize: 12 }} onClick={() => setKeyframe(k)}>
                关键帧：{k === 0 ? "自动" : `${k}s`}
              </button>
            ))}
          </div>
          <p style={{ marginTop: 8, fontSize: 12.5, color: isOver || !isKeyframeOk ? "#c2410c" : "#15803d" }}>
            {isOver
              ? "危险：码率超过上行带宽 60%，直播极易丢帧转圈！"
              : !isKeyframeOk
                ? "提醒：直播平台要求关键帧间隔严格填 2 秒，别留自动或 1 秒。"
                : "正常：CBR 固定码率稳妥，关键帧 2 秒达标。"}
          </p>
        </div>

        <div className="obs-box">
          <strong style={{ fontSize: 13.5, display: "block", marginBottom: 6 }}>拍手测延迟：Sync Offset（同步偏移）</strong>
          <label style={{ fontSize: 12.5, color: "var(--muted)", display: "grid", gap: 3 }}>
            <span>给音频加延迟：{syncOffset >= 0 ? `+${syncOffset}` : syncOffset} ms（模拟采集卡慢 120ms）</span>
            <input type="range" min={-100} max={280} step={10} value={syncOffset} onChange={(e) => setSyncOffset(Number(e.target.value))} />
          </label>
          <div className="sync-pulse-track">
            <div className="sync-lane">
              <span>视频拍手帧</span>
              <span className="sync-spike" style={{ left: "58%", background: "#38bdf8" }} />
            </div>
            <div className="sync-lane">
              <span>音频波形峰</span>
              <span
                className="sync-spike"
                style={{ left: `${Math.min(92, Math.max(24, 58 + residualMs * 0.14))}%`, background: syncOk ? "#4ade80" : "#fb923c", transition: "left 0.18s ease" }}
              />
            </div>
          </div>
          <p style={{ marginTop: 8, fontSize: 12.5, color: syncOk ? "#15803d" : "#c2410c" }}>
            当前残余偏差：{residualMs >= 0 ? `+${residualMs}` : residualMs} ms ——{" "}
            {syncOk ? "落在 ±80ms 以内，人耳无感 · 达标" : "声画明显脱节！继续调 Sync Offset 把绿条对齐蓝条。"}
          </p>
        </div>
      </div>
    </section>
  );
}
