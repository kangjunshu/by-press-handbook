import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { briefingItems } from "./content";

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgVertical = `${import.meta.env.BASE_URL}assets/scenes/campus-vertical.webp`;

// === 1. 第 01 章：接单审题排雷微信群模拟 ===
export function BriefingChatSim() {
  const [asked, setAsked] = useState<string[]>([]);
  const feedRef = useRef<HTMLDivElement>(null);

  const essentialTotal = briefingItems.filter((x) => x.essential).length;
  const essentialHit = briefingItems.filter((x) => x.essential && asked.includes(x.id)).length;
  const done = essentialHit === essentialTotal;

  useEffect(() => {
    if (!asked.length || !feedRef.current) return;
    const ctx = gsap.context(() => {
      const bubbles = feedRef.current?.querySelectorAll(".chat-turn:last-child");
      if (bubbles?.length) {
        gsap.fromTo(
          bubbles,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        );
      }
    }, feedRef);
    return () => ctx.revert();
  }, [asked]);

  function ask(id: string) {
    setAsked((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">
            模拟对话 · 已问清 {essentialHit} / {essentialTotal} 项
          </span>
          <h3>出发前先问清：模拟接单对话</h3>
        </div>
        {asked.length > 0 && (
          <button type="button" className="btn-ghost" onClick={() => setAsked([])}>
            重新模拟
          </button>
        )}
      </div>

      <div ref={feedRef} className="chat-box">
        <div className="chat-msg is-in">
          <small>主办方老师 · 刚刚</small>
          <p>“明天上午九点展厅有个开幕式，麻烦记者团来拍个视频哈～”</p>
        </div>
        {asked.map((id) => {
          const item = briefingItems.find((x) => x.id === id);
          if (!item) return null;
          return (
            <div key={id} className="chat-turn">
              <div className={`chat-msg is-out${item.essential ? "" : " is-meh"}`}>
                <small>你 {item.essential ? "· 必问 ✓" : "· 干扰项"}</small>
                <p>{item.question}</p>
              </div>
              <div className="chat-msg is-in">
                <small>主办方老师</small>
                <p>{item.reply}</p>
                {item.risk && <span className="chat-risk">{item.risk}</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="chat-progress">
        <i style={{ width: `${(essentialHit / essentialTotal) * 100}%` }} />
      </div>

      {done ? (
        <div className="verdict is-ok" style={{ marginTop: 12 }}>
          <strong>五个关键信息都问到了，可以准备出门。</strong>
          <p className="rescue-line">
            进场时间、关键节点、画幅、名单和审片节点都齐了，下面直接填进任务单发群里分工就行。
          </p>
        </div>
      ) : (
        <div className="chat-choices">
          {briefingItems.map((item) => {
            const picked = asked.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={picked}
                className={`chat-choice${picked ? (item.essential ? " is-ok" : " is-bad") : ""}`}
                onClick={() => ask(item.id)}
              >
                {item.question}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

// === 2. 第 05 章：现场机位蹲点沙盘 ===
type Spot = {
  id: string;
  label: string;
  x: number;
  y: number;
  rot: number;
  rating: "best" | "ok" | "bad";
  msg: string;
};

type StagePreset = {
  id: "ceremony" | "lecture" | "stage" | "sports";
  label: string;
  feature: string;
  spots: Spot[];
};

const stagePresets: StagePreset[] = [
  {
    id: "ceremony",
    label: "开幕揭牌",
    feature: "正前方有平面摄影师",
    spots: [
      { id: "p1", label: "左侧 45°", x: 122, y: 152, rot: -26, rating: "best", msg: "合适的 A 机位：正侧脸和动作清楚，不挡平面摄影。" },
      { id: "p2", label: "正中第一排", x: 240, y: 170, rot: -90, rating: "bad", msg: "不太建议：挡住后排观众，也容易和平面摄影撞位。" },
      { id: "p3", label: "右侧 45°", x: 358, y: 152, rot: -154, rating: "ok", msg: "合适的 B 机位：和 A 机位错开角度，用来补手部和观众反应。" },
      { id: "p4", label: "逆光窗边", x: 422, y: 92, rot: 175, rating: "bad", msg: "注意逆光：正对明亮大窗反拍，人脸容易偏暗。" },
      { id: "p5", label: "后排中道", x: 240, y: 238, rot: -90, rating: "ok", msg: "稳妥全景位：适合长焦或全景备机，交代整场气氛与到场人数。" },
    ],
  },
  {
    id: "lecture",
    label: "报告厅讲座",
    feature: "主屏幕亮度高 · 两侧有走道",
    spots: [
      { id: "p1", label: "左通道前", x: 96, y: 150, rot: -28, rating: "best", msg: "好机位：侧前方抓主讲人表情和手势，不遮挡前排同学视线。" },
      { id: "p2", label: "讲台正前", x: 215, y: 156, rot: -90, rating: "bad", msg: "禁忌位：来回蹲起严重干扰听众，老师也容易被打断。" },
      { id: "p3", label: "右通道中", x: 382, y: 196, rot: -148, rating: "ok", msg: "最佳 B 机位：顺光拍听众认真记笔记、抬头看 PPT 的反应镜头。" },
      { id: "p4", label: "舞台侧翼", x: 420, y: 88, rot: 180, rating: "bad", msg: "糟糕位：只拍到后脑勺和刺眼投影光，几乎没法用。" },
      { id: "p5", label: "后排高台", x: 240, y: 240, rot: -90, rating: "best", msg: "A 机位守稳：三脚架架高录完整段讲话与主视觉，最省心。" },
    ],
  },
  {
    id: "stage",
    label: "文艺晚会",
    feature: "前排观众会举手机",
    spots: [
      { id: "p1", label: "舞台左前", x: 102, y: 146, rot: -22, rating: "ok", msg: "B 机位佳点：低角度仰拍乐器、袖口与领舞高潮特写很出片。" },
      { id: "p2", label: "观众前排低位", x: 240, y: 188, rot: -90, rating: "bad", msg: "高危位：一旦高潮全场举手机，画面下半截全是人头和手机屏。" },
      { id: "p3", label: "控台旁架高", x: 240, y: 240, rot: -90, rating: "best", msg: "最佳 A 机位：架高避开人头，完整记录群舞队形与舞台灯光变化。" },
      { id: "p4", label: "右侧边幕", x: 382, y: 138, rot: -158, rating: "ok", msg: "适合拍观众席荧光棒和笑脸，方便做转场衔接。" },
      { id: "p5", label: "追光灯正前", x: 420, y: 186, rot: -135, rating: "bad", msg: "爆白位：正吃强烈舞台射灯炫光，演员脸部容易过曝失真。" },
    ],
  },
  {
    id: "sports",
    label: "运动会终点",
    feature: "跑道警戒线外拍摄",
    spots: [
      { id: "p1", label: "终点外 45°", x: 112, y: 148, rot: -26, rating: "best", msg: "A 机位佳点：60fps 抓冲线面部和胸部压线，站在警戒线外最安全。" },
      { id: "p2", label: "跑道中央", x: 240, y: 120, rot: -90, rating: "bad", msg: "严禁站位：阻挡运动员冲刺并有碰撞危险。" },
      { id: "p3", label: "看台侧高点", x: 374, y: 204, rot: -146, rating: "ok", msg: "B 机位佳点：长焦压缩跑道层次，顺便带看台挥旗加油。" },
      { id: "p4", label: "铅球落区旁", x: 420, y: 92, rot: 170, rating: "bad", msg: "危险区域：严禁站在投掷项目落区附近拍摄。" },
      { id: "p5", label: "直道侧低位", x: 240, y: 238, rot: -90, rating: "ok", msg: "适合抓起跑蹬地和接力棒交接特写。" },
    ],
  },
];

export function StagePositionSandpit() {
  const [presetId, setPresetId] = useState<StagePreset["id"]>("ceremony");
  const [placing, setPlacing] = useState<"A" | "B">("A");
  const [camA, setCamA] = useState("p1");
  const [camB, setCamB] = useState("p3");

  const refA = useRef<SVGGElement>(null);
  const refB = useRef<SVGGElement>(null);
  const preset = stagePresets.find((x) => x.id === presetId) ?? stagePresets[0];
  const spotA = preset.spots.find((s) => s.id === camA) ?? preset.spots[0];
  const spotB = preset.spots.find((s) => s.id === camB) ?? preset.spots[2];

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (refA.current) {
        gsap.to(refA.current, {
          attr: { transform: `translate(${spotA.x} ${spotA.y}) rotate(${spotA.rot})` },
          duration: 0.45,
          ease: "power3.out",
        });
      }
      if (refB.current) {
        gsap.to(refB.current, {
          attr: { transform: `translate(${spotB.x} ${spotB.y}) rotate(${spotB.rot})` },
          duration: 0.45,
          ease: "power3.out",
        });
      }
    });
    return () => ctx.revert();
  }, [spotA, spotB]);

  function placeAt(id: string) {
    if (placing === "A") setCamA(id);
    else setCamB(id);
  }

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">现场机位沙盘</span>
          <h3>先在图上蹲好 A / B 机位，再去现场不慌</h3>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 10 }}>
        {stagePresets.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip${presetId === p.id ? " is-active" : ""}`}
            onClick={() => {
              setPresetId(p.id);
              setCamA(p.spots[0].id);
              setCamB(p.spots[2].id);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="chip-row">
        <button
          type="button"
          className={`chip${placing === "A" ? " is-active" : ""}`}
          onClick={() => setPlacing("A")}
        >
          正在摆放：A 机位（主守稳）
        </button>
        <button
          type="button"
          className={`chip${placing === "B" ? " is-active" : ""}`}
          onClick={() => setPlacing("B")}
        >
          正在摆放：B 机位（补细节）
        </button>
      </div>

      <div className="sandpit-grid">
        <div className="axis-stage" aria-label="舞台俯视机位沙盘">
          <svg viewBox="0 0 480 280">
            <rect x="64" y="24" width="352" height="58" rx="10" fill="rgba(33,150,243,0.12)" stroke="#2196f3" strokeWidth="1.2" />
            <text x="240" y="57" textAnchor="middle" fill="currentColor" fontSize="13">主舞台 / LED 屏（{preset.feature}）</text>

            <rect x="86" y="114" width="308" height="104" rx="10" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.35)" strokeDasharray="4 4" />
            <text x="240" y="140" textAnchor="middle" fill="#636c78" fontSize="11">观众席（尽量别从中间穿行挡视线）</text>

            {preset.spots.map((s) => {
              const fill = s.rating === "best" ? "#0e7a52" : s.rating === "ok" ? "#0284c7" : "#c02626";
              return (
                <g key={s.id} style={{ cursor: "pointer" }} onClick={() => placeAt(s.id)}>
                  <circle cx={s.x} cy={s.y} r="15" fill={fill} opacity="0.14" />
                  <circle cx={s.x} cy={s.y} r="7" fill={fill} />
                  <text x={s.x} y={s.y + 24} textAnchor="middle" fill={fill} fontSize="10.5">{s.label}</text>
                </g>
              );
            })}

            <g ref={refA} transform={`translate(${spotA.x} ${spotA.y}) rotate(${spotA.rot})`}>
              <polygon points="0,0 56,-22 56,22" fill="rgba(33,150,243,0.18)" />
              <circle r="12" fill="#1d4ed8" />
              <text textAnchor="middle" dy="4" fill="#fff" fontSize="10" fontWeight="600" transform={`rotate(${-spotA.rot})`}>A</text>
            </g>

            <g ref={refB} transform={`translate(${spotB.x} ${spotB.y}) rotate(${spotB.rot})`}>
              <polygon points="0,0 48,-18 48,18" fill="rgba(14,122,82,0.18)" />
              <circle r="12" fill="#0e7a52" />
              <text textAnchor="middle" dy="4" fill="#fff" fontSize="10" fontWeight="600" transform={`rotate(${-spotB.rot})`}>B</text>
            </g>
          </svg>
        </div>

        <div className="sandpit-notes">
          <div className={`verdict ${spotA.rating === "bad" ? "is-warn" : "is-ok"}`} style={{ marginTop: 0 }}>
            <strong>A 机位 · {spotA.label}</strong>
            <p className="rescue-line" style={{ color: "inherit" }}>{spotA.msg}</p>
          </div>
          <div className={`verdict ${spotB.rating === "bad" ? "is-warn" : "is-ok"}`} style={{ marginTop: 0 }}>
            <strong>B 机位 · {spotB.label}</strong>
            <p className="rescue-line" style={{ color: "inherit" }}>{spotB.msg}</p>
          </div>
          <p className="tool-sub" style={{ marginBottom: 0 }}>
            点击图中任意彩色圆点即可挪动机位。双机最稳公式：一台远/稳保完整起止，一台侧/近抓特写反应。
          </p>
        </div>
      </div>
    </section>
  );
}

// === 3. 第 09 章：发片前 60 秒找茬模拟器 ===
type BugItem = {
  id: string;
  tc: string;
  label: string;
  detail: string;
  fixText: string;
};

const bugs: BugItem[] = [
  { id: "black", tc: "00:08", label: "闪黑帧", detail: "两个片段没吸紧，中间闪出 2 帧纯黑画面。", fixText: "吸紧接缝，消除黑帧" },
  { id: "log", tc: "00:24", label: "漏套 LUT", detail: "中间插进来的一条 B 机位忘了套 V-Log 还原，突然发灰。", fixText: "补套官方 Rec.709 LUT" },
  { id: "safe", tc: "00:41", label: "竖屏遮挡", detail: "字幕贴太靠下，发抖音会被账号名和文案压住。", fixText: "上移字幕到安全区" },
  { id: "typo", tc: "00:55", label: "头衔错字", detail: "名单写的是“副院长”，字幕打漏了一个“副”字。", fixText: "按名单改为“副院长”" },
];

export function PreFlightBugHunt() {
  const [activeId, setActiveId] = useState(bugs[0].id);
  const [fixed, setFixed] = useState<string[]>([]);
  const viewRef = useRef<HTMLDivElement>(null);

  const cur = bugs.find((b) => b.id === activeId) ?? bugs[0];
  const isFixed = fixed.includes(cur.id);
  const allFixed = fixed.length === bugs.length;

  function fixCurrent() {
    if (!fixed.includes(cur.id)) {
      setFixed((prev) => [...prev, cur.id]);
      if (viewRef.current) {
        gsap.fromTo(
          viewRef.current,
          { scale: 0.99 },
          { scale: 1, duration: 0.28, ease: "power2.out" },
        );
      }
    }
  }

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">
            通看练习 · 已处理 {fixed.length} / {bugs.length}
          </span>
          <h3>发片前通看：找出这 4 处常见失误</h3>
        </div>
        {fixed.length > 0 && (
          <button type="button" className="btn-ghost" onClick={() => setFixed([])}>
            重置找茬
          </button>
        )}
      </div>

      <div className="chip-row">
        {bugs.map((b) => {
          const ok = fixed.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              className={`chip${activeId === b.id ? " is-active" : ""}`}
              onClick={() => setActiveId(b.id)}
            >
              {ok ? "✓ " : "⚠ "}
              {b.tc} {b.label}
            </button>
          );
        })}
      </div>

      <div ref={viewRef} className="bug-preview">
        {cur.id === "black" && !isFixed ? (
          <div className="bug-black-screen">
            <span className="mono">[ 00:08:02 ] 检测到 2 帧纯黑闪帧</span>
          </div>
        ) : (
          <img
            className="lab-photo"
            src={
              cur.id === "safe"
                ? imgVertical
                : cur.id === "typo"
                  ? imgDetail
                  : imgWide
            }
            alt="导出样片预览"
            style={{
              objectPosition: cur.id === "safe" ? "center 32%" : "center center",
              filter: cur.id === "log" && !isFixed ? "saturate(0.32) contrast(0.62) brightness(1.1)" : "none",
              transition: "filter 0.4s ease",
            }}
          />
        )}

        <div className="lab-hud">
          <span className="hud-pill mono">播放器预览 · {cur.tc}</span>
          <span className={`hud-pill ${isFixed ? "is-good" : "is-bad"}`}>
            {isFixed ? "已修复 ✓" : `待处理：${cur.label}`}
          </span>
        </div>

        {cur.id === "safe" && (
          <div
            className="jcut-caption"
            style={{
              bottom: isFixed ? "24%" : "6%",
              background: isFixed ? "rgba(14, 122, 82, 0.85)" : "rgba(192, 38, 38, 0.86)",
              transition: "all 0.35s ease",
            }}
          >
            {isFixed ? "字幕已上移至安全区 ✓" : "（被抖音底部文案遮挡！）"}
          </div>
        )}

        {cur.id === "typo" && (
          <div
            className="jcut-caption"
            style={{
              background: isFixed ? "rgba(14, 122, 82, 0.85)" : "rgba(192, 38, 38, 0.86)",
            }}
          >
            {isFixed ? "李某某 · 艺术设计学院副院长 ✓" : "李某某 · 艺术设计学院院长（漏了“副”字）"}
          </div>
        )}
      </div>

      <div className="bug-bar">
        <p className="tool-sub" style={{ margin: 0 }}>{cur.detail}</p>
        <button
          type="button"
          className="btn-primary"
          disabled={isFixed}
          onClick={fixCurrent}
        >
          {isFixed ? "该处已修好" : cur.fixText}
        </button>
      </div>

      {allFixed && (
        <div className="verdict is-ok" style={{ marginTop: 12 }}>
          <strong>4 处都核对改好了，可以导出交审或发布。</strong>
        </div>
      )}
    </section>
  );
}
