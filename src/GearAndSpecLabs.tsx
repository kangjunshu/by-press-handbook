import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const BASE = import.meta.env.BASE_URL;
const gear = {
  s5m2: `${BASE}assets/gear/s5m2.webp`,
  s5m2Top: `${BASE}assets/gear/s5m2-top.webp`,
  s5m2Rear: `${BASE}assets/gear/s5m2-rear.webp`,
  rs4: `${BASE}assets/gear/rs4.webp`,
  tripod: `${BASE}assets/gear/tripod.webp`,
  pocket4: `${BASE}assets/gear/pocket4pro.webp`,
  air3: `${BASE}assets/gear/air3.webp`,
  rc2: `${BASE}assets/gear/rc2.webp`,
  avata2: `${BASE}assets/gear/avata2.webp`,
  djimic: `${BASE}assets/gear/djimic.webp`,
  sdcard: `${BASE}assets/gear/sdcard.webp`,
  iphone: `${BASE}assets/gear/iphone.webp`,
  monitor: `${BASE}assets/gear/monitor.webp`,
};
const imgWide = `${BASE}assets/scenes/stage-wide.webp`;
const imgAudience = `${BASE}assets/scenes/audience-reaction.webp`;
const markUrl = `${BASE}assets/by-press-mark.png`;

// === 1. 第 02 章：松下 S5M2 实机俯视 / 背面 / M 档屏幕三合一图解 ===
const s5m2TopSpots = [
  { id: "drive", x: 12, y: 45, label: "驱动转盘", title: "左侧驱动模式转盘", desc: "控制单拍、连拍、定时自拍与高分辨率模式。拍视频时通常不用频繁动它；拍新闻合影时确认不是误拧在 10 秒延时上。" },
  { id: "shoe", x: 36, y: 56, label: "热靴", title: "冷/热靴接口", desc: "固定大疆无线麦 RX 接收端、小型机顶补光灯或 XLR 音频扩展模块。装上去后务必拧紧底部锁环防止走动甩落。" },
  { id: "dial", x: 62, y: 40, label: "模式转盘", title: "切「创意视频 M」挡", desc: "松下 S5M2 的视频档与拍照 M 档是分开的！拍正式活动务必拧到带摄像机图标的「创意视频 M」，光圈、快门、ISO 全部手动锁定，防止 PPT 翻页时亮度乱跳。" },
  { id: "wb", x: 77, y: 23, label: "WB", title: "白平衡独立键", desc: "按下后拧拨轮锁定色温 K 值（礼堂 4000–4500K、晴天 5400–5600K、阴天 6000–6500K），严禁在混光会议室开自动白平衡。" },
  { id: "iso", x: 83, y: 23, label: "ISO", title: "双原生 ISO 切换", desc: "V-Log 下物理原生 ISO 为 640（LOW）和 4000（HIGH）。暗场直接切 4000，别停在 2500/3200 硬扛脏噪点。" },
  { id: "rec", x: 81, y: 39, label: "录像键", title: "独立红色录像键", desc: "按下开始录制，屏幕四周会出现红色 Tally 边框。每次开拍务必亲眼确认红框亮起且秒数在走，别空录一场。" },
  { id: "front", x: 82, y: 11, label: "前拨轮", title: "前拨轮与快门/开关", desc: "默认前拨轮控光圈（多人合影收 F4–F5.6），后拨轮控快门（30fps 配 1/60s，遇频闪切 1/50s 或 Synchro Scan）。" },
  { id: "rear", x: 91, y: 57, label: "后拨轮", title: "后拨轮（快门 / 微调）", desc: "在 Synchro Scan（同步扫描）开启状态下，缓慢转动后拨轮即可精细微调快门消除报告厅 LED 大屏横条。" },
  { id: "afmode", x: 61, y: 72, label: "S/C/MF", title: "对焦模式拨杆", desc: "拍人物走动切 C（连续追焦 AFC）；固定机位拍讲座锁定焦点后切 MF，避免有人路过镜头突然拉风箱虚焦。" },
] as const;

const s5m2RearSpots = [
  { id: "play", x: 11, y: 38, label: "回放", title: "回放键（试录 5 秒复核）", desc: "到场第一步试录 5 秒立刻点回放放大看 LED 屏有没有黑横条、人物脸上有没有爆白。" },
  { id: "lvf", x: 19, y: 38, label: "LVF", title: "LVF / 屏幕切换", desc: "大太阳户外看不清翻转屏时切到电子取景器（EVF）精准看构图与对焦峰值。" },
  { id: "sys", x: 39, y: 73, label: "系统频率", title: "System Frequency（系统频率）", desc: "图中屏幕正停在系统频率选项：国内电网为 50Hz，选 50.00Hz（PAL 25p/50p）最防频闪；团队统一 30p/60p（59.94Hz）时进室内务必锁 1/50s 或开同步扫描。" },
  { id: "afjoy", x: 72, y: 43, label: "摇杆", title: "八向小摇杆", desc: "指哪移哪快速切换对焦点，按一下中心即可回正到画面中央。" },
  { id: "afon", x: 78, y: 34, label: "AF ON", title: "AF-ON 后对焦键", desc: "习惯用大拇指锁焦点时非常好用，配合半按快门互不干扰。" },
  { id: "q", x: 76, y: 57, label: "Q 菜单", title: "Q 快捷菜单", desc: "一键调出分辨率/帧率、照片格调（V-Log）、音频增益、对焦区域，比翻主菜单快五倍。" },
  { id: "menu", x: 79, y: 75, label: "MENU", title: "MENU/SET 与控制拨盘", desc: "开启 V-Log、双原生 ISO、同步扫描、Clean HDMI 输出都从这里进。" },
  { id: "disp", x: 83, y: 89, label: "DISP.", title: "DISP. 显示切换", desc: "按到显示「电子水平仪 + 波形监视器（Waveform）」页面，脚架歪不歪、V-Log 中灰是否在 42 IRE 一眼看见。" },
] as const;

const lcdExplanations: Record<string, { label: string; title: string; tip: string }> = {
  fps: { label: "C4K 30p / 60p", title: "帧率决定动态感与进光量", tip: "日常新闻、会议、夜景统一用 30p（夜间严禁 60p，进光砍半发黑）；只有运动会冲线、晚会袖口等需要放慢的镜头才临时切 60p。" },
  profile: { label: "V-Log / 标准", title: "有时间调色用 V-Log，急出用标准", tip: "V-Log 保留 14+ 档动态范围并解锁双原生 ISO 640/4000，务必开「V-Log 查看助手」预览 Rec.709；当天发快讯没空还原就切标准/自然。" },
  ss: { label: "SS 1/50s / 1/60s / Synchro", title: "180° 快门法则与防频闪", tip: "户外 30p 用 1/60s（阳光太强加 ND 镜，别拉到 1/4000s）；室内遇 LED 屏横条先切 1/50s，消不干净就开 Synchro Scan 微调。" },
  aperture: { label: "F2.8 / F4.0 / F5.6", title: "光圈控景深与多人清晰度", tip: "单人专访 F2.8 虚化自然；揭牌、签约、合影站成一排必须收到 F4.0–F5.6，避免旁边嘉宾虚掉。" },
  iso: { label: "ISO 640 / 4000 / 2500(误)", title: "紧贴双原生 ISO 基准值", tip: "640 是低原生电路，4000 是高原生电路。如果切到 2500 暗部噪点反而更明显——暗场宁可直接跳到 4000 并锁住 HIGH。" },
  wb: { label: "4200K / 5600K / AWB(误)", title: "手动 K 值锁稳肤色", tip: "报告厅混光 4000–4500K、晴天 5400–5600K、阴天 6000–6500K。开 AWB 在 PPT 翻页时人脸会一会儿黄一会儿青。" },
};

export function S5M2ManualGuide() {
  const [view, setView] = useState<"top" | "rear" | "lcd">("top");
  const [spotId, setSpotId] = useState<string>(s5m2TopSpots[2].id);
  const [lcdKey, setLcdKey] = useState<string>("iso");
  const [isoVal, setIsoVal] = useState<"640" | "2500" | "4000">("640");
  const [ssVal, setSsVal] = useState<"1/60" | "1/50" | "1/4000">("1/50");
  const [wbVal, setWbVal] = useState<"4200K" | "5600K" | "AWB">("4200K");
  const infoRef = useRef<HTMLDivElement>(null);

  const spots = view === "top" ? s5m2TopSpots : s5m2RearSpots;
  const activeSpot = spots.find((s) => s.id === spotId) ?? spots[0];

  useEffect(() => {
    if (!infoRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(infoRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" });
    }, infoRef);
    return () => ctx.revert();
  }, [spotId, view, lcdKey, isoVal, ssVal, wbVal]);

  function switchView(next: "top" | "rear" | "lcd") {
    setView(next);
    if (next === "top") setSpotId(s5m2TopSpots[2].id);
    if (next === "rear") setSpotId(s5m2RearSpots[2].id);
  }

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">S5M2 实机图解</span>
          <h3>松下 LUMIX S5M2 顶部 / 背面按键与 M 档屏幕模拟</h3>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 12 }}>
        <button type="button" className={`chip${view === "top" ? " is-active" : ""}`} onClick={() => switchView("top")}>顶部按键（实机图）</button>
        <button type="button" className={`chip${view === "rear" ? " is-active" : ""}`} onClick={() => switchView("rear")}>背面与频率（实机图）</button>
        <button type="button" className={`chip${view === "lcd" ? " is-active" : ""}`} onClick={() => switchView("lcd")}>M 档屏幕模拟</button>
      </div>

      {view !== "lcd" ? (
        <div className="gear-hotspot-grid">
          <div className="gear-photo-box" style={{ background: "#11161e", padding: 0 }}>
            <img
              src={view === "top" ? gear.s5m2Top : gear.s5m2Rear}
              alt={view === "top" ? "松下 LUMIX S5M2 实机顶部按键" : "松下 LUMIX S5M2 实机背面按键与屏幕"}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            {spots.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`hotspot-dot${spotId === s.id ? " is-active" : ""}`}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                onClick={() => setSpotId(s.id)}
                aria-label={s.label}
                title={s.label}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <div className="gear-info-col">
            <div className="chip-row" style={{ marginBottom: 10 }}>
              {spots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip${spotId === s.id ? " is-active" : ""}`}
                  style={{ padding: "5px 11px", fontSize: 12.5 }}
                  onClick={() => setSpotId(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div ref={infoRef} className="gear-detail-box">
              <strong>{activeSpot.title}</strong>
              <p>{activeSpot.desc}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="gear-hotspot-grid">
          <div className="s5m2-lcd">
            <div className="s5m2-lcd-screen">
              <img
                src={imgWide}
                alt="S5M2 屏幕模拟画面"
                style={{
                  filter:
                    isoVal === "2500"
                      ? "brightness(0.88) contrast(0.92) saturate(0.85)"
                      : wbVal === "AWB"
                        ? "hue-rotate(-14deg) saturate(1.08)"
                        : ssVal === "1/4000"
                          ? "brightness(0.55)"
                          : "none",
                  transition: "filter 0.28s ease",
                }}
              />
              <div className="lcd-top-bar">
                <button type="button" className={`lcd-param${lcdKey === "fps" ? " is-selected" : ""}`} onClick={() => setLcdKey("fps")}>
                  M · C4K 30p 10bit
                </button>
                <button type="button" className={`lcd-param${lcdKey === "profile" ? " is-selected" : ""}`} onClick={() => setLcdKey("profile")}>
                  V-Log [LUT]
                </button>
                <span style={{ color: "#4ade80" }}>REC ● 00:12</span>
              </div>
              <div className="lcd-level" aria-hidden="true" />
              <div className="lcd-ire-box">
                <div style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8" }}>
                  <span>IRE</span><span>{isoVal === "4000" ? "58" : isoVal === "2500" ? "44*" : "42"}</span>
                </div>
                <div style={{ marginTop: 3, height: 26, background: "linear-gradient(to top, rgba(56,189,248,0.12), rgba(74,222,128,0.45) 45%, rgba(251,191,36,0.18))", borderRadius: 3, position: "relative" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: "42%", borderTop: "1px dashed rgba(255,255,255,0.55)" }} />
                </div>
              </div>
              <div className="lcd-bottom-bar">
                <button
                  type="button"
                  className={`lcd-param${lcdKey === "ss" ? " is-selected" : ""}`}
                  onClick={() => {
                    setLcdKey("ss");
                    setSsVal((v) => (v === "1/50" ? "1/60" : v === "1/60" ? "1/4000" : "1/50"));
                  }}
                >
                  SS {ssVal}
                </button>
                <button type="button" className={`lcd-param${lcdKey === "aperture" ? " is-selected" : ""}`} onClick={() => setLcdKey("aperture")}>
                  F2.8
                </button>
                <button
                  type="button"
                  className={`lcd-param${lcdKey === "iso" ? " is-selected" : ""}`}
                  onClick={() => {
                    setLcdKey("iso");
                    setIsoVal((v) => (v === "640" ? "4000" : v === "4000" ? "2500" : "640"));
                  }}
                >
                  ISO {isoVal}
                </button>
                <button
                  type="button"
                  className={`lcd-param${lcdKey === "wb" ? " is-selected" : ""}`}
                  onClick={() => {
                    setLcdKey("wb");
                    setWbVal((v) => (v === "4200K" ? "5600K" : v === "5600K" ? "AWB" : "4200K"));
                  }}
                >
                  {wbVal}
                </button>
              </div>
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: "#94a3b8" }}>
              点屏幕底部参数可直接切换数值（试试 ISO 640 / 4000 / 2500、SS 1/50 / 1/4000、4200K / AWB）。
            </p>
          </div>
          <div className="gear-info-col">
            <div ref={infoRef} className="gear-detail-box">
              <strong>{lcdExplanations[lcdKey].title}</strong>
              <p>{lcdExplanations[lcdKey].tip}</p>
              {lcdKey === "iso" && (
                <p style={{ marginTop: 8, color: isoVal === "2500" ? "#c2410c" : "var(--accent)", fontSize: 13.5 }}>
                  当前值：ISO {isoVal} ——{" "}
                  {isoVal === "640"
                    ? "LOW 原生基准，白天和明亮室内最纯净。"
                    : isoVal === "4000"
                      ? "HIGH 原生基准，夜晚和暗场比 2500 更干净。"
                      : "非原生中间档！暗部噪点会明显增多，建议切回 640 或直接跳 4000。"}
                </p>
              )}
              {lcdKey === "ss" && (
                <p style={{ marginTop: 8, color: ssVal === "1/4000" ? "#c2410c" : "var(--accent)", fontSize: 13.5 }}>
                  当前值：{ssVal} ——{" "}
                  {ssVal === "1/50"
                    ? "国内 50Hz 电网下防 LED 屏频闪最稳。"
                    : ssVal === "1/60"
                      ? "30fps 的 180° 标准快门，动态模糊自然。"
                      : "过快！画面发暗且运动会生硬卡顿，大太阳请加 ND 镜压光。"}
                </p>
              )}
              {lcdKey === "wb" && (
                <p style={{ marginTop: 8, color: wbVal === "AWB" ? "#c2410c" : "var(--accent)", fontSize: 13.5 }}>
                  当前值：{wbVal} ——{" "}
                  {wbVal === "AWB"
                    ? "混光报告厅开自动白平衡会导致肤色随 PPT 翻页发黄发青！"
                    : wbVal === "4200K"
                      ? "室内礼堂/顶灯混光稳妥基准。"
                      : "晴天户外标准日光色温。"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// === 2. 第 03 章：稳定器 / 三脚架 / Pocket 4 Pro 防摔与 Z 轴演示 ===
export function RigSafetyDeck() {
  const [tab, setTab] = useState<"rs4" | "tripod" | "pocket">("rs4");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [zBad, setZBad] = useState(true);
  const zRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tab !== "pocket" || !zRef.current) return;
    const ctx = gsap.context(() => {
      gsap.killTweensOf(zRef.current);
      gsap.fromTo(
        zRef.current,
        { y: 0 },
        {
          y: zBad ? -18 : -4,
          duration: zBad ? 0.28 : 0.65,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        },
      );
    }, zRef);
    return () => ctx.revert();
  }, [tab, zBad]);

  const items =
    tab === "rs4"
      ? {
          img: gear.rs4,
          title: "大疆 RS4 稳定器：防摔与调平核对",
          checks: [
            "开机前已解锁三轴并完成物理调平（松手不歪）",
            "提壶手柄滑入后已用力轻拽，确认锁扣卡死",
            "走动时双膝微屈、脚跟到脚尖迈小步",
            "休息时已锁回三轴并立稳三脚撑",
          ],
        }
      : tab === "tripod"
        ? {
            img: gear.tripod,
            title: "三脚架：调平、快拆板与禁止抱跑",
            checks: [
              "已同时核对脚架气泡和相机电子水平仪",
              "转移位置前已取下相机或收拢脚架腿，绝不抱展开脚架跑步",
              "快拆板用完立刻拧回云台锁紧或放固定小袋",
              "户外有风已降中轴并在挂钩压重物",
            ],
          }
        : {
            img: gear.pocket4,
            title: "Pocket 4 Pro：非必要不用，用就控好 Z 轴",
            checks: [
              "确认确实需要轻量化副机位（正式主拍优先微单）",
              "白平衡 K 值、帧率、色彩模式已与主机位对齐",
              "锐化设 -1，避免画面发硬",
              "走动时放慢脚步、手肘缓冲控制上下（Z 轴）起伏",
            ],
          };

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">防摔与稳镜</span>
          <h3>三件高频支撑装备的上机前核对</h3>
        </div>
      </div>

      <div className="chip-row">
        <button type="button" className={`chip${tab === "rs4" ? " is-active" : ""}`} onClick={() => setTab("rs4")}>稳定器 RS4</button>
        <button type="button" className={`chip${tab === "tripod" ? " is-active" : ""}`} onClick={() => setTab("tripod")}>三脚架</button>
        <button type="button" className={`chip${tab === "pocket" ? " is-active" : ""}`} onClick={() => setTab("pocket")}>Pocket 4 Pro</button>
      </div>

      <div className="rig-grid">
        <div className="gear-photo-box is-compact">
          <img src={items.img} alt={items.title} />
        </div>
        <div className="rig-right">
          <h4 style={{ fontSize: 16, fontWeight: 500, marginBottom: 10 }}>{items.title}</h4>
          <div className="check-list">
            {items.checks.map((text, i) => {
              const key = `${tab}-${i}`;
              const on = !!checked[key];
              return (
                <label key={key} className={on ? "is-done" : ""}>
                  <input type="checkbox" checked={on} onChange={(e) => setChecked((p) => ({ ...p, [key]: e.target.checked }))} />
                  <span>{text}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {tab === "pocket" && (
        <div className="zaxis-box">
          <div className="zaxis-head">
            <span style={{ fontSize: 13.5 }}>Z 轴上下起伏示意</span>
            <div className="btn-group">
              <button type="button" className={`chip${zBad ? " is-active" : ""}`} style={{ padding: "4px 12px", fontSize: 12.5 }} onClick={() => setZBad(true)}>大步快走（上下晃）</button>
              <button type="button" className={`chip${!zBad ? " is-active" : ""}`} style={{ padding: "4px 12px", fontSize: 12.5 }} onClick={() => setZBad(false)}>屈膝慢走（Z 轴稳）</button>
            </div>
          </div>
          <div className="zaxis-stage">
            <div ref={zRef} className="zaxis-frame">Pocket 4 Pro 取景框</div>
          </div>
        </div>
      )}
    </section>
  );
}

// === 3. 第 06 章：DJI Fly 避障 HUD & Avata 2 鸡腿控互动 ===
const avataControls = [
  { id: "lock", label: "锁定键", title: "双击启动 / 长按起飞与降落", desc: "双击启动桨叶怠速转动，长按自动起飞并悬停在约 1 米高度。降落时在开阔地面上方长按即可。" },
  { id: "trigger", label: "油门扳机", title: "食指扣动控制前进速度", desc: "扣得越深飞行速度越快，松开自动减速悬停。新手务必轻扣慢飞，留出反应距离。" },
  { id: "wrist", label: "手腕转向", title: "轻微转动手腕控制航向", desc: "搭配飞行眼镜实时画面，手腕向左/右微倾机身同步转向，别猛甩手腕。" },
  { id: "stick", label: "方向摇杆", title: "大拇指控制垂直升降与平移", desc: "前后推拉控制上升下降，左右推拉控制横向平移。牢记：Avata 2 无前/侧向避障，前方安全全靠飞手眼判。" },
] as const;

export function AerialFpvLab({ embed = false }: { embed?: boolean }) {
  const [tab, setTab] = useState<"djifly" | "avata">("djifly");
  const [flyMode, setFlyMode] = useState<"day" | "night30" | "night60">("night30");
  const [ctrlId, setCtrlId] = useState<string>(avataControls[0].id);
  const ctrl = avataControls.find((c) => c.id === ctrlId) ?? avataControls[0];

  const isNight = flyMode !== "day";
  const isBad60 = flyMode === "night60";

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">航拍与穿越机</span>
            <h3>DJI Fly 避障界面 & Avata 2 鸡腿控图解</h3>
          </div>
        </div>
      )}

      {!embed && (
        <div className="chip-row">
          <button type="button" className={`chip${tab === "djifly" ? " is-active" : ""}`} onClick={() => setTab("djifly")}>DJI Fly 夜间与避障</button>
          <button type="button" className={`chip${tab === "avata" ? " is-active" : ""}`} onClick={() => setTab("avata")}>Avata 2 与鸡腿控</button>
        </div>
      )}

      {tab === "djifly" && (
        <>
          <div className="chip-row" style={{ marginBottom: 10 }}>
            <button type="button" className={`chip${flyMode === "day" ? " is-active" : ""}`} onClick={() => setFlyMode("day")}>白天开阔（C 档 30fps）</button>
            <button type="button" className={`chip${flyMode === "night30" ? " is-active" : ""}`} onClick={() => setFlyMode("night30")}>夜间正确（30fps）</button>
            <button type="button" className={`chip${flyMode === "night60" ? " is-active" : ""}`} onClick={() => setFlyMode("night60")}>夜间错误（60fps 发黑）</button>
          </div>
          <div className="fly-hud">
            <img
              src={imgWide}
              alt="DJI Fly 画面模拟"
              className="lab-photo"
              style={{
                filter: isBad60
                  ? "brightness(0.28) contrast(1.25) saturate(0.7)"
                  : isNight
                    ? "brightness(0.62) contrast(1.08)"
                    : "none",
                transition: "filter 0.35s ease",
              }}
            />
            <div className="fly-top">
              <span className="hud-pill mono">C 档 · 平稳</span>
              <span className={`hud-pill ${isNight ? "is-bad" : "is-good"}`}>
                {isNight ? "光线弱：视觉避障已失效" : "APAS 避障已开启"}
              </span>
              <span className="hud-pill mono">GPS 19 · 78%</span>
            </div>
            {isNight && (
              <div className="fly-warn-banner">
                注意：当前环境光线不足，下视及前向视觉避障不可用，请仅依赖目视和 GPS 谨慎缓飞。
              </div>
            )}
            <div className="fly-bottom">
              <span className="hud-pill mono">H 42m · D 68m</span>
              <span className={`hud-pill mono ${isBad60 ? "is-bad" : ""}`}>
                4K · {isBad60 ? "60fps · 1/120s（进光不足）" : "30fps · 1/60s"}
              </span>
            </div>
          </div>
          {!embed && (
            <div className="mini-gear-row">
              <img src={gear.air3} alt="大疆 Air 3" />
              <img src={gear.rc2} alt="大疆 RC 2 遥控器" />
              <p className="tool-sub" style={{ margin: 0 }}>
                飞 Air 3 + RC 2 务必切 C 档慢慢推杆，别一把推到底；大晚上绝对不要切 60fps，进光量减半画面黑糊。
              </p>
            </div>
          )}
        </>
      )}

      {tab === "avata" && (
        <div className="gear-hotspot-grid">
          <div className="gear-photo-box">
            <img src={gear.avata2} alt="Avata 2 穿越机与单手体感穿越摇杆" />
            <span className="fpv-corner-warn">无前 / 侧向避障</span>
          </div>
          <div className="gear-info-col">
            <div className="chip-row" style={{ marginBottom: 10 }}>
              {avataControls.map((c) => (
                <button key={c.id} type="button" className={`chip${ctrlId === c.id ? " is-active" : ""}`} onClick={() => setCtrlId(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
            <div className="gear-detail-box">
              <strong>{ctrl.title}</strong>
              <p>{ctrl.desc}</p>
            </div>
            <p className="note-warn" style={{ marginTop: 10 }}>
              Avata 2 机身仅配备下视和后视定位，夜间弱光下连这两项也会失效。新手必须先在 DJI Fly 虚拟飞行练熟再实飞。
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

// === 4. 第 08 章：大疆无线麦接线步骤 ===
export function DjiMicHookupGuide() {
  const [step, setStep] = useState(0);
  const steps = [
    { label: "1. 插对孔", title: "3.5mm TRS 线接红色 MIC 孔", desc: "把大疆麦接收端（RX）OUT 口连到相机侧边红色 MIC 输入孔，不要错插到旁边的黑色耳机孔，否则全段静音。" },
    { label: "2. 降机内增益", title: "压低相机录音电平防底噪", desc: "相机内部放大器底噪偏大，先调到较低档（-12 dB 或 1–3 格），靠发射端/接收端给足正常电平。" },
    { label: "3. 安全音轨", title: "开启 -6 dB 安全音轨", desc: "若机型支持安全轨，务必打开。主轨突然因大笑或掌声爆音时，副轨低 6 dB 还能直接救急。" },
    { label: "4. 试录回放", title: "正式开拍前戴耳机试听 3 秒", desc: "说一句正常音量的话录 3 秒再回放确认清晰不炸音。用手机接 Type-C 接收端时同样要拔下或戴耳机确认。" },
  ];
  const cur = steps[step];

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">接线实操</span>
          <h3>大疆无线麦外接 4 步检查</h3>
        </div>
      </div>
      <div className="rig-grid">
        <div className="gear-photo-box is-compact">
          <img src={gear.djimic} alt="大疆无线麦克风" />
        </div>
        <div className="rig-right">
          <div className="chip-row" style={{ marginBottom: 10 }}>
            {steps.map((s, i) => (
              <button key={s.label} type="button" className={`chip${step === i ? " is-active" : ""}`} onClick={() => setStep(i)}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="gear-detail-box">
            <strong>{cur.title}</strong>
            <p>{cur.desc}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// === 5. 第 10 章：校徽边距、字体描边阴影与抖音共创 ===
export function PackagingStyleLab({ embed = false }: { embed?: boolean }) {
  const [logoGood, setLogoGood] = useState(true);
  const [textMode, setTextMode] = useState<"good" | "stroke" | "whitebox" | "heavy">("good");
  const [usedCo, setUsedCo] = useState(2);

  const subStyle: React.CSSProperties =
    textMode === "good"
      ? {
          color: "#ffffff",
          fontFamily: `PuHui, "PingFang SC", "Microsoft YaHei", sans-serif`,
          fontWeight: 500,
          textShadow: "0 2px 6px rgba(0, 0, 0, 0.45)",
          background: "transparent",
          padding: "4px 10px",
        }
      : textMode === "stroke"
        ? {
            color: "#fef08a",
            fontFamily: `"KaiTi", "STKaiti", serif`,
            fontWeight: 700,
            WebkitTextStroke: "2px #000",
            background: "transparent",
            padding: "4px 10px",
          }
        : textMode === "whitebox"
          ? {
              color: "#11161d",
              background: "#ffffff",
              fontWeight: 600,
              padding: "6px 18px",
              borderRadius: 0,
            }
          : {
              color: "#ffffff",
              fontWeight: 600,
              textShadow: "0 4px 14px rgba(0,0,0,0.98), 0 0 18px rgba(0,0,0,0.95), 0 2px 2px #000",
              background: "transparent",
              padding: "4px 10px",
            };

  return (
    <section className={embed ? "" : "tool-card"}>
      {!embed && (
        <div className="tool-head">
          <div>
            <span className="eyebrow">包装规范对比</span>
            <h3>一眼看出规范版面和常见错误的区别</h3>
          </div>
        </div>
      )}

      <div className="chip-row" style={{ marginBottom: 10 }}>
        <button type="button" className={`chip${logoGood ? " is-active" : ""}`} onClick={() => setLogoGood(true)}>校徽：规范留边距</button>
        <button type="button" className={`chip${!logoGood ? " is-active" : ""}`} onClick={() => setLogoGood(false)}>校徽：错顶左上角</button>
      </div>
      <div className="chip-row">
        <button type="button" className={`chip${textMode === "good" ? " is-active" : ""}`} onClick={() => setTextMode("good")}>正黑 + 轻阴影（推荐）</button>
        <button type="button" className={`chip${textMode === "stroke" ? " is-active" : ""}`} onClick={() => setTextMode("stroke")}>错误：花体粗描边</button>
        <button type="button" className={`chip${textMode === "whitebox" ? " is-active" : ""}`} onClick={() => setTextMode("whitebox")}>错误：白底黑字</button>
        <button type="button" className={`chip${textMode === "heavy" ? " is-active" : ""}`} onClick={() => setTextMode("heavy")}>错误：阴影过重</button>
      </div>

      <div className="lab-viewport">
        <img src={imgAudience} alt="校徽与字幕排版对比" className="lab-photo" />
        <img
          src={markUrl}
          alt="BY PRESS 标志"
          style={{
            position: "absolute",
            left: logoGood ? "5%" : "0px",
            top: logoGood ? "7%" : "0px",
            width: logoGood ? "34px" : "46px",
            height: logoGood ? "34px" : "46px",
            background: logoGood ? "transparent" : "#ffffff",
            padding: logoGood ? 0 : "4px",
            objectFit: "contain",
            transition: "all 0.3s ease",
            filter: logoGood ? "drop-shadow(0 1px 4px rgba(0,0,0,0.35))" : "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: "10%",
            transform: "translateX(-50%)",
            fontSize: "clamp(15px, 2vw, 22px)",
            whiteSpace: "nowrap",
            transition: "all 0.25s ease",
            ...subStyle,
          }}
        >
          今天我们记录了一场校园艺术展开幕式
        </div>
      </div>

      {!embed && (
        <div className="cocreate-card">
          <div>
            <strong>抖音原生共创额度（本月发起方上限 4 次）</strong>
            <p className="tool-sub" style={{ margin: "4px 0 0" }}>
              被邀请方不限次数，单条最多加 5 名共创者。剩余发起额度：<b>{Math.max(0, 4 - usedCo)} / 4</b>
            </p>
          </div>
          <div className="btn-group">
            <button type="button" className="btn-ghost" onClick={() => setUsedCo((v) => Math.max(0, v - 1))}>-1</button>
            <button type="button" className="btn-ghost" onClick={() => setUsedCo((v) => Math.min(4, v + 1))}>+1 已发起</button>
          </div>
        </div>
      )}
    </section>
  );
}

// === 6. 第 11 章：剪映多机位同步 + AU 降噪对比 + 显示器/iPhone 对色 ===
export function PostWorkflowLab() {
  const [synced, setSynced] = useState(false);
  const [auOn, setAuOn] = useState(false);
  const [colorDevice, setColorDevice] = useState<"monitor" | "iphone" | "android">("monitor");

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">后期进阶</span>
          <h3>多机位自动对齐、AU 轻度降噪与色彩对位</h3>
        </div>
      </div>

      <div className="post-subcard">
        <div className="zaxis-head">
          <strong>1. 剪映「视音频对齐 / 多机位序列」</strong>
          <button type="button" className="btn-primary" style={{ padding: "5px 14px", fontSize: 12.5 }} onClick={() => setSynced((v) => !v)}>
            {synced ? "恢复错位" : "一键按波形对齐"}
          </button>
        </div>
        <div className="sync-lanes">
          <div className="tl-row">
            <span className="tl-lbl">A机</span>
            <div className="tl-lane"><div className="tl-clip v1-a" style={{ left: synced ? "16%" : "4%", width: "68%", transition: "left 0.55s cubic-bezier(.22,.8,.22,1)" }}>A 机位主画面（含参考音）</div></div>
          </div>
          <div className="tl-row">
            <span className="tl-lbl">B机</span>
            <div className="tl-lane"><div className="tl-clip v1-b" style={{ left: synced ? "16%" : "26%", width: "68%", transition: "left 0.55s cubic-bezier(.22,.8,.22,1)" }}>B 机位侧面（含参考音）</div></div>
          </div>
          <div className="tl-row">
            <span className="tl-lbl">麦</span>
            <div className="tl-lane"><div className="tl-clip a1-b" style={{ left: "16%", width: "68%" }}>大疆麦干净主音轨</div></div>
          </div>
        </div>
      </div>

      <div className="post-subcard">
        <div className="zaxis-head">
          <strong>2. Adobe Audition 降噪（40%–60%）</strong>
          <button type="button" className="btn-ghost" onClick={() => setAuOn((v) => !v)}>
            {auOn ? "对比未降噪" : "开启 AU 4 步处理"}
          </button>
        </div>
        <div className="au-wave">
          {Array.from({ length: 28 }, (_, i) => {
            const speech = i >= 6 && i <= 11 || i >= 16 && i <= 23;
            const h = speech ? (auOn ? 64 + (i % 3) * 10 : 78 + (i % 4) * 8) : (auOn ? 10 : 32 + (i % 3) * 6);
            return <span key={i} style={{ height: `${h}%`, background: speech ? (auOn ? "#22c55e" : "#38bdf8") : (auOn ? "rgba(148,163,184,0.35)" : "#f59e0b"), transition: "all 0.35s ease" }} />;
          })}
        </div>
        <p className="tool-sub" style={{ margin: "8px 0 0" }}>
          {auOn
            ? "底噪明显压低、高通切掉 80Hz 低频嗡声、硬限制锁在 -1~-3 dB，导出 WAV 回剪映。"
            : "未处理时空白段带明显空调嗡鸣底噪，说话峰值也不够稳。别把降噪量拉到 100%，会产生金属味。"}
        </p>
      </div>

      <div className="post-subcard">
        <div className="zaxis-head">
          <strong>3. 调色显示器与手机色彩对位</strong>
          <div className="btn-group">
            <button type="button" className={`chip${colorDevice === "monitor" ? " is-active" : ""}`} style={{ padding: "4px 12px", fontSize: 12.5 }} onClick={() => setColorDevice("monitor")}>Mini LED / OLED</button>
            <button type="button" className={`chip${colorDevice === "iphone" ? " is-active" : ""}`} style={{ padding: "4px 12px", fontSize: 12.5 }} onClick={() => setColorDevice("iphone")}>iPhone 对位</button>
            <button type="button" className={`chip${colorDevice === "android" ? " is-active" : ""}`} style={{ padding: "4px 12px", fontSize: 12.5 }} onClick={() => setColorDevice("android")}>艳丽安卓屏</button>
          </div>
        </div>
        <div className="color-check-row">
          <img src={colorDevice === "monitor" ? gear.monitor : gear.iphone} alt="色彩对位设备" className="mini-dev-img" />
          <p className="tool-sub" style={{ margin: 0 }}>
            {colorDevice === "monitor"
              ? "优先使用色准可靠的 Mini LED 或 OLED 显示器（如校准后的 Mac 屏）做基础校色和还原。"
              : colorDevice === "iphone"
                ? "导完样片传到 iPhone 上再看一遍，确认肤色、冷暖和暗部亮度在主流手机上表现正常。"
                : "避免拿默认偏艳的安卓屏当校色基准，否则你看到的正常饱和度到了别的设备上容易发灰发淡。"}
          </p>
        </div>
      </div>
    </section>
  );
}

// === 7. 第 12 章：存储卡与高速数据线底线卡 ===
export function StorageHardwareCard() {
  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">硬件底线</span>
          <h3>内存卡等级、USB4 数据线与安全推出</h3>
        </div>
      </div>
      <div className="rig-grid">
        <div className="gear-photo-box is-compact">
          <img src={gear.sdcard} alt="V60 高速存储卡" />
        </div>
        <div className="rig-right">
          <dl className="param-grid" style={{ marginTop: 0 }}>
            <div>
              <dt>存储卡底线</dt>
              <dd>禁用 V10 及以下；至少 V30，4K 高码率选 V60 / V90</dd>
            </div>
            <div>
              <dt>传输数据线</dt>
              <dd>优先 USB4 / 雷电 4（或 10Gbps 高速线 + 高速读卡器）</dd>
            </div>
            <div className="span-2">
              <dt>防丢卡铁律</dt>
              <dd>核对完文件数与大小后，必须在电脑上先点「安全推出磁盘」，等盘符消失再拔卡和硬盘。</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
