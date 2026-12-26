import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const BASE = import.meta.env.BASE_URL;
const gear = {
  s5m2: `${BASE}assets/gear/s5m2.webp`,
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

// === 1. 第 02 章：松下 S5M2 M 档真机热点图解 ===
const s5m2Spots = [
  { id: "dial", x: 30, y: 27, label: "模式转盘", title: "拧到「创意视频」切 M 档", desc: "不要用 P 档或全自动拍活动。切到摄像机图标并选 M 档，光圈、快门、ISO 全部手动锁死，舞台换灯和 PPT 翻页时亮度不会乱跳。" },
  { id: "wb", x: 56, y: 20, label: "WB / ISO 键", title: "双原生 ISO 与手动 K 值", desc: "V-Log 下松下 S5M2 双原生 ISO 是 640 和 4000，暗场直接跳 4000 别卡在 2500。WB 键锁固定 K 值（礼堂 4000–4500K，晴天 5400–5600K）。" },
  { id: "disp", x: 74, y: 31, label: "拨轮与 DISP", title: "前后拨轮 + 电子水平仪", desc: "前/后拨轮分别控制光圈与快门（30fps 配 1/60s，遇频闪改 1/50s）。按 DISP 调出电子水平仪和直方图，确保画面横平竖直、高光不爆。" },
  { id: "mic", x: 20, y: 58, label: "侧边接口", title: "红色 MIC 孔与 USB-C 传数", desc: "接大疆无线麦 RX 必须插红色 MIC 孔（别插到黑色耳机监听孔）。机内录音增益压低，配合耳机监听。拷片用 USB4/雷电 4 线或高速读卡器。" },
] as const;

export function S5M2ManualGuide() {
  const [spotId, setSpotId] = useState<string>(s5m2Spots[0].id);
  const infoRef = useRef<HTMLDivElement>(null);
  const spot = s5m2Spots.find((s) => s.id === spotId) ?? s5m2Spots[0];

  useEffect(() => {
    if (!infoRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(infoRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" });
    }, infoRef);
    return () => ctx.revert();
  }, [spotId]);

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">真机图解</span>
          <h3>松下 S5M2 视频 M 档怎么设？点蓝点看细节</h3>
        </div>
      </div>
      <div className="gear-hotspot-grid">
        <div className="gear-photo-box">
          <img src={gear.s5m2} alt="松下 LUMIX S5M2 主机" />
          {s5m2Spots.map((s) => (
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
            {s5m2Spots.map((s) => (
              <button key={s.id} type="button" className={`chip${spotId === s.id ? " is-active" : ""}`} onClick={() => setSpotId(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
          <div ref={infoRef} className="gear-detail-box">
            <strong>{spot.title}</strong>
            <p>{spot.desc}</p>
          </div>
        </div>
      </div>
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
          fontFamily: `"PingFang SC", "Microsoft YaHei", sans-serif`,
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
