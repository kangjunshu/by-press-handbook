import { useState } from "react";
import {
  eventPresets,
  cameraScenarios,
  cameraDevices,
  getCameraAdvice,
  shotLists,
  reviewCases,
  folders,
  exportPresets,
  quizQuestions,
  type CameraScenarioId,
  type CameraDeviceId,
} from "./content";

export type Saved = {
  read: number[];
  checks: Record<string, boolean>;
  ratings: Record<string, string>;
  answers: Record<string, number>;
  submitted: boolean;
  last: number;
};

const imgVertical = `${import.meta.env.BASE_URL}assets/scenes/campus-vertical.webp`;
const sceneImgs = {
  wide: `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`,
  detail: `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`,
  audience: `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`,
  vertical: imgVertical,
};

function CopyButton({ text, label = "复制" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button type="button" className="btn-ghost" onClick={handleCopy}>
      {copied ? "已复制 ✓" : label}
    </button>
  );
}

// === 第 1 章：出活任务单生成器 ===
export function TaskBriefBuilder() {
  const [presetId, setPresetId] = useState(eventPresets[0].id);
  const [title, setTitle] = useState(eventPresets[0].title);
  const [date, setDate] = useState("2026-10-08 09:00");
  const [place, setPlace] = useState(eventPresets[0].place);
  const [format, setFormat] = useState<string>(eventPresets[0].format);
  const [duration, setDuration] = useState(eventPresets[0].duration);
  const [moments, setMoments] = useState(eventPresets[0].moments);
  const [crew, setCrew] = useState("A机位：小李  B机位：小王  收音/剪辑：小陈");
  const [deadline, setDeadline] = useState("次日 12:00 交 V01 初审");

  function applyPreset(id: string) {
    const p = eventPresets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(id);
    setTitle(p.title);
    setPlace(p.place);
    setFormat(p.format);
    setDuration(p.duration);
    setMoments(p.moments);
  }

  const sheet = [
    `【拍摄任务单】${title || "未填写活动名"}`,
    `时间：${date || "待确认"}`,
    `地点：${place || "待确认"}`,
    `画幅 / 平台：${format}`,
    `目标时长：${duration}`,
    `关键节点：${moments}`,
    `分工：${crew}`,
    `交片节点：${deadline}`,
    `提醒：名单提前要文字版；收工整卡双备份再清卡。`,
  ].join("\n");

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">实用工具</span>
          <h3>出发前任务单生成器</h3>
        </div>
        <CopyButton text={sheet} label="复制任务单" />
      </div>
      <div className="chip-row">
        {eventPresets.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip${presetId === p.id ? " is-active" : ""}`}
            onClick={() => applyPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="form-grid">
        <label>
          活动名称
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          时间
          <input value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          地点
          <input value={place} onChange={(e) => setPlace(e.target.value)} />
        </label>
        <label>
          目标时长
          <input value={duration} onChange={(e) => setDuration(e.target.value)} />
        </label>
        <label className="span-2">
          画幅与平台
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option>横屏 16:9（公众号 / B站 / 大屏）</option>
            <option>竖屏 9:16（抖音 / 视频号）</option>
            <option>横竖都要（先保横屏）</option>
          </select>
        </label>
        <label className="span-2">
          只有一次的关键节点
          <input value={moments} onChange={(e) => setMoments(e.target.value)} />
        </label>
        <label>
          小组成员分工
          <input value={crew} onChange={(e) => setCrew(e.target.value)} />
        </label>
        <label>
          交片时间
          <input value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
      </div>
      <pre className="code-preview">{sheet}</pre>
    </section>
  );
}

// === 第 2 章：相机参数速查 + 存储卡时长速算 ===
export function CameraFieldGuide() {
  const [scenario, setScenario] = useState<CameraScenarioId>("meeting");
  const [device, setDevice] = useState<CameraDeviceId>("s5m2");
  const [bitrate, setBitrate] = useState(150);
  const [cardGb, setCardGb] = useState(128);

  const advice = getCameraAdvice(scenario, device);
  const mbPerSec = bitrate / 8;
  const gbPerHour = (mbPerSec * 3600) / 1000;
  const usableGb = cardGb * 0.9;
  const totalMinutes = Math.floor((usableGb / gbPerHour) * 60);

  return (
    <>
      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">现场速查</span>
            <h3>场景 × 机型参数直查表</h3>
          </div>
        </div>
        <div className="picker-group">
          <span className="picker-label">你在什么场景？</span>
          <div className="chip-row">
            {cameraScenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip${scenario === s.id ? " is-active" : ""}`}
                onClick={() => setScenario(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="picker-group">
          <span className="picker-label">手里拿的是什么设备？</span>
          <div className="chip-row">
            {cameraDevices.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`chip${device === d.id ? " is-active" : ""}`}
                onClick={() => setDevice(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <dl className="param-grid">
          <div>
            <dt>分辨率 / 帧率</dt>
            <dd>{advice.resFps}</dd>
          </div>
          <div>
            <dt>快门速度</dt>
            <dd>{advice.shutter}</dd>
          </div>
          <div>
            <dt>光圈</dt>
            <dd>{advice.aperture}</dd>
          </div>
          <div>
            <dt>ISO</dt>
            <dd>{advice.iso}</dd>
          </div>
          <div>
            <dt>白平衡</dt>
            <dd>{advice.wb}</dd>
          </div>
          <div>
            <dt>色彩模式</dt>
            <dd>{advice.color}</dd>
          </div>
        </dl>

        <div className="advice-notes">
          <p className="note-warn">
            <strong>最容易踩的坑：</strong>
            {advice.pitfall}
          </p>
          <p className="note-tip">
            <strong>现场怎么稳：</strong>
            {advice.rescue}
          </p>
        </div>
      </section>

      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">小工具</span>
            <h3>存储卡够录多久？</h3>
          </div>
        </div>
        <div className="form-grid">
          <label>
            相机码率（Mbps）
            <select value={bitrate} onChange={(e) => setBitrate(Number(e.target.value))}>
              <option value={60}>60 Mbps（普通 1080P / 手机）</option>
              <option value={100}>100 Mbps（4K 30fps 常见）</option>
              <option value={150}>150 Mbps（S5M2 4K 4:2:0 / Pocket 3）</option>
              <option value={200}>200 Mbps（4K 10bit 4:2:2 常见）</option>
              <option value={400}>400 Mbps（高码率 ALL-I）</option>
            </select>
          </label>
          <label>
            存储卡容量（GB）
            <select value={cardGb} onChange={(e) => setCardGb(Number(e.target.value))}>
              <option value={64}>64 GB</option>
              <option value={128}>128 GB</option>
              <option value={256}>256 GB</option>
              <option value={512}>512 GB</option>
            </select>
          </label>
        </div>
        <div className="stat-row">
          <div>
            <span>写入速度</span>
            <strong>{mbPerSec.toFixed(1)} MB/s</strong>
          </div>
          <div>
            <span>每小时占空间</span>
            <strong>{gbPerHour.toFixed(1)} GB</strong>
          </div>
          <div>
            <span>预留 10% 后约可录</span>
            <strong>
              {Math.floor(totalMinutes / 60)} 小时 {totalMinutes % 60} 分钟
            </strong>
          </div>
        </div>
      </section>
    </>
  );
}

// === 第 4 章：4 类活动必拍分镜清单 ===
export function ShotListPlanner({
  saved,
  update,
}: {
  saved: Saved;
  update: (s: Partial<Saved>) => void;
}) {
  const [kind, setKind] = useState<keyof typeof shotLists>("meeting");
  const current = shotLists[kind];
  const copyText = [
    `【${current.label} · 必拍分镜清单】`,
    ...current.items.map(
      (x, i) => `${i + 1}. [${x.shot}] ${x.content}（${x.cam} · ${x.dur}）— ${x.note}`,
    ),
  ].join("\n");

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">现场清单</span>
          <h3>四类高频活动必拍分镜</h3>
        </div>
        <CopyButton text={copyText} label="复制清单" />
      </div>
      <div className="chip-row">
        {(Object.keys(shotLists) as (keyof typeof shotLists)[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`chip${kind === k ? " is-active" : ""}`}
            onClick={() => setKind(k)}
          >
            {shotLists[k].label}
          </button>
        ))}
      </div>
      <p className="tool-sub">{current.tip}</p>
      <div className="shot-list">
        {current.items.map((item, i) => {
          const key = `shot-${kind}-${i}`;
          const checked = !!saved.checks[key];
          return (
            <label key={key} className={`shot-row${checked ? " is-done" : ""}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  update({ checks: { ...saved.checks, [key]: e.target.checked } })
                }
              />
              <span className="shot-tag">{item.shot}</span>
              <span className="shot-body">
                <strong>{item.content}</strong>
                <small>
                  {item.cam} · {item.dur} · {item.note}
                </small>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

// === 第 6 章：8 个素材筛选练习 ===
export function ReviewDrill({
  saved,
  update,
}: {
  saved: Saved;
  update: (s: Partial<Saved>) => void;
}) {
  const [idx, setIdx] = useState(0);
  const c = reviewCases[idx];
  const picked = saved.ratings[idx];
  const doneCount = reviewCases.filter((_, i) => saved.ratings[i]).length;
  const hitCount = reviewCases.filter((item, i) => saved.ratings[i] === item.grade).length;
  const grades: { id: "A" | "B" | "C" | "X"; label: string }[] = [
    { id: "A", label: "A 必用" },
    { id: "B", label: "B 补位" },
    { id: "C", label: "C 弃用" },
    { id: "X", label: "X 禁发" },
  ];

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">
            挑片练习 · 已做 {doneCount}/{reviewCases.length} · 判断对 {hitCount} 条
          </span>
          <h3>遇到这几条素材，你怎么分档？</h3>
        </div>
        {doneCount > 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => update({ ratings: {} })}
          >
            重做
          </button>
        )}
      </div>

      <div className="chip-row">
        {reviewCases.map((_, i) => {
          const r = saved.ratings[i];
          const ok = r === reviewCases[i].grade;
          return (
            <button
              key={i}
              type="button"
              className={`chip chip-num${idx === i ? " is-active" : ""}${r ? (ok ? " is-ok" : " is-bad") : ""}`}
              onClick={() => setIdx(i)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="case-box">
        <div className="case-split">
          <div className="case-thumb">
            <img
              src={sceneImgs[c.scene]}
              alt={c.title}
              style={{
                filter:
                  c.fx === "blur"
                    ? "blur(5px)"
                    : c.fx === "dim"
                      ? "brightness(0.75) saturate(0.8)"
                      : "none",
              }}
            />
            {c.fx === "privacy" && <span className="thumb-badge">含隐私表格示意</span>}
            {c.fx === "blur" && <span className="thumb-badge">严重失焦示意</span>}
          </div>
          <div>
            <h4>{c.title}</h4>
            <p>{c.desc}</p>
          </div>
        </div>
        <div className="grade-row">
          {grades.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`grade-btn${picked === g.id ? " is-picked" : ""}`}
              onClick={() => update({ ratings: { ...saved.ratings, [idx]: g.id } })}
            >
              {g.label}
            </button>
          ))}
        </div>
        {picked && (
          <div className={`verdict ${picked === c.grade ? "is-ok" : "is-warn"}`}>
            <p>
              <strong>
                {picked === c.grade ? "判断对了。" : `更建议放进 ${c.grade} 档。`}
              </strong>{" "}
              {c.verdict}
            </p>
            <p className="rescue-line">现场/后期怎么处理：{c.rescue}</p>
          </div>
        )}
      </div>
    </section>
  );
}

// === 第 7 章：音量刻度 + 真图 9:16 竖屏安全区 + 改片意见生成器 ===
export function EditToolkit() {
  const [safeMode, setSafeMode] = useState<"safe" | "bad">("safe");
  const [ver, setVer] = useState("V02");
  const [tc, setTc] = useState("00:32");
  const [tag, setTag] = useState("字幕错字");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([
    "【V01 · 00:18 · 声音问题】主持人说话时背景音乐稍大，建议压到 -24 dB。",
    "【V01 · 00:46 · 字幕错字】嘉宾头衔按主办方名单核对后改为“副院长”。",
  ]);

  function addNote() {
    const clean = note.trim();
    if (!clean) return;
    setNotes((list) => [...list, `【${ver} · ${tc || "00:00"} · ${tag}】${clean}`]);
    setNote("");
  }

  return (
    <>
      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">剪辑参照 · 真图安全区</span>
            <h3>音量刻度尺 & 9:16 竖屏遮挡对比</h3>
          </div>
        </div>
        <div className="edit-split">
          <div className="meter-block">
            <span className="picker-label">常用混音区间（dB）</span>
            <div className="meter-row">
              <span>人声 / 采访</span>
              <div className="meter-track">
                <i style={{ left: "62%", width: "22%" }} className="m-voice" />
              </div>
              <b>-12 ~ -6</b>
            </div>
            <div className="meter-row">
              <span>纯空镜 BGM</span>
              <div className="meter-track">
                <i style={{ left: "54%", width: "20%" }} className="m-music" />
              </div>
              <b>-14 ~ -10</b>
            </div>
            <div className="meter-row">
              <span>现场环境 / 掌声</span>
              <div className="meter-track">
                <i style={{ left: "32%", width: "20%" }} className="m-amb" />
              </div>
              <b>-24 ~ -18</b>
            </div>
            <div className="meter-row">
              <span>有人说话时 BGM</span>
              <div className="meter-track">
                <i style={{ left: "22%", width: "20%" }} className="m-bed" />
              </div>
              <b>-28 ~ -22</b>
            </div>
            <div className="meter-scale">
              <span>-36</span>
              <span>-24</span>
              <span>-12</span>
              <span>0 dB</span>
            </div>

            <div className="chip-row" style={{ marginTop: 18, marginBottom: 0 }}>
              <button
                type="button"
                className={`chip${safeMode === "safe" ? " is-active" : ""}`}
                onClick={() => setSafeMode("safe")}
              >
                构图安全（推荐）
              </button>
              <button
                type="button"
                className={`chip${safeMode === "bad" ? " is-active" : ""}`}
                onClick={() => setSafeMode("bad")}
              >
                构图偏低（被遮挡）
              </button>
            </div>
            <p className="tool-sub" style={{ marginBottom: 0 }}>
              {safeMode === "safe"
                ? "人物和字幕收在中间偏上，抖音和视频号发出去不会被底部文案和点赞按钮压住。"
                : "字幕放太低、人物构图偏下，发到手机上直接被账号名和标题挡个严严实实。"}
            </p>
          </div>

          <div className="safe-wrap">
            <span className="picker-label">抖音 / 视频号竖屏实拍对比</span>
            <div
              className={`safe-photo-frame ${safeMode === "safe" ? "is-safe" : "is-bad"}`}
              aria-label="9:16 竖屏安全区真图示意"
            >
              <img src={imgVertical} alt="北海校园志愿者竖屏实拍" />
              <div className="safe-zone-top">顶部状态栏</div>
              <div className="safe-zone-right">
                <span>赞</span>
                <span>评</span>
                <span>转</span>
              </div>
              <div className="safe-zone-caption">“欢迎新生同学往这边走”</div>
              <div className="safe-zone-bottom">
                @北艺记者团 · 文案遮挡区（底部约 20%）
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="tool-card">
        <div className="tool-head">
          <div>
            <span className="eyebrow">团队沟通</span>
            <h3>规范改片意见生成器</h3>
          </div>
          <CopyButton text={notes.join("\n")} label="复制全部意见" />
        </div>
        <div className="form-grid feedback-form">
          <label>
            版本
            <select value={ver} onChange={(e) => setVer(e.target.value)}>
              <option>V01</option>
              <option>V02</option>
              <option>V03</option>
              <option>V04</option>
            </select>
          </label>
          <label>
            时间码
            <input
              value={tc}
              placeholder="00:32"
              onChange={(e) => setTc(e.target.value)}
            />
          </label>
          <label>
            问题类型
            <select value={tag} onChange={(e) => setTag(e.target.value)}>
              <option>字幕错字</option>
              <option>声音问题</option>
              <option>画面/节奏</option>
              <option>色彩不一致</option>
              <option>隐私/授权</option>
            </select>
          </label>
          <label className="span-2">
            怎么改（直接写具体做法）
            <input
              value={note}
              placeholder="例如：切掉前 2 秒空等，接后面同学鼓掌镜头"
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addNote();
                }
              }}
            />
          </label>
          <button type="button" className="btn-primary add-note-btn" onClick={addNote}>
            添加一条
          </button>
        </div>
        <ul className="note-list">
          {notes.map((line, i) => (
            <li key={`${line}-${i}`}>
              <span>{line}</span>
              <button
                type="button"
                className="link-del"
                onClick={() => setNotes((list) => list.filter((_, j) => j !== i))}
              >
                删
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// === 第 8 章：目录树 + 导出预设 ===
export function FolderNamingTool() {
  const [date, setDate] = useState("20261008");
  const [eventName, setEventName] = useState("艺术展开幕");
  const [cam, setCam] = useState("A机位");
  const [initials, setInitials] = useState("KJS");
  const [ver, setVer] = useState("V01");

  const safeDate = (date || "20261008").replace(/[^\d]/g, "").slice(0, 8) || "20261008";
  const safeName = (eventName || "校园活动").trim().replace(/\s+/g, "_");
  const safeInit = (initials || "XX").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "XX";
  const rootDir = `${safeDate}_${safeName}`;
  const treeText = [
    `${rootDir}/`,
    ...folders.map((f) => `├── ${f.name}/`),
    `│   └── (说明：按活动建一次，旧样片别覆盖)`,
  ].join("\n");

  const macCmd = `mkdir -p "${rootDir}"/{01_原始素材/{A机位,B机位,航拍,录音},02_工程文件,03_图文与名单,04_音频与音乐,05_交审样片,06_最终成片}`;
  const winCmd = `mkdir "${rootDir}\\01_原始素材\\A机位","${rootDir}\\01_原始素材\\B机位","${rootDir}\\02_工程文件","${rootDir}\\03_图文与名单","${rootDir}\\04_音频与音乐","${rootDir}\\05_交审样片","${rootDir}\\06_最终成片"`;

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">一键生成</span>
          <h3>标准目录与规范命名工具</h3>
        </div>
        <div className="btn-group">
          <CopyButton text={macCmd} label="复制 Mac 命令" />
          <CopyButton text={winCmd} label="复制 Win 命令" />
        </div>
      </div>

      <div className="form-grid">
        <label>
          活动日期（8 位）
          <input value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          活动简称
          <input value={eventName} onChange={(e) => setEventName(e.target.value)} />
        </label>
        <label>
          机位
          <select value={cam} onChange={(e) => setCam(e.target.value)}>
            <option>A机位</option>
            <option>B机位</option>
            <option>航拍</option>
            <option>录音</option>
          </select>
        </label>
        <label>
          当前版本
          <select value={ver} onChange={(e) => setVer(e.target.value)}>
            <option>V01</option>
            <option>V02</option>
            <option>V03</option>
            <option>V04</option>
          </select>
        </label>
        <label className="span-2">
          拍摄者姓名拼音缩写（方便多机位溯源沟通）
          <input value={initials} placeholder="例如 KJS" onChange={(e) => setInitials(e.target.value)} />
        </label>
      </div>

      <pre className="code-preview">{treeText}</pre>

      <div className="naming-table">
        <div>
          <span>原始素材示例</span>
          <code>{safeDate}_{safeName}_{cam}_{safeInit}_001.MP4</code>
        </div>
        <div>
          <span>交审样片</span>
          <code>{safeDate}_{safeName}_样片_{ver}.mp4</code>
        </div>
        <div>
          <span>最终发布成片</span>
          <code>{safeDate}_{safeName}_横屏成片_{ver}.mp4</code>
        </div>
        <div className="is-bad-example">
          <span>千万别这么起名</span>
          <code>终版_真的不改了最终版2_导出.mp4</code>
        </div>
      </div>
    </section>
  );
}

export function ExportPresetCard() {
  const [id, setId] = useState(exportPresets[0].id);
  const p = exportPresets.find((x) => x.id === id) ?? exportPresets[0];

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">导出预设</span>
          <h3>发哪个平台，直接抄哪一栏</h3>
        </div>
      </div>
      <div className="chip-row">
        {exportPresets.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip${id === item.id ? " is-active" : ""}`}
            onClick={() => setId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <dl className="param-grid">
        <div>
          <dt>画幅比例</dt>
          <dd>{p.ratio}</dd>
        </div>
        <div>
          <dt>分辨率</dt>
          <dd>{p.res}</dd>
        </div>
        <div>
          <dt>帧率</dt>
          <dd>{p.fps}</dd>
        </div>
        <div>
          <dt>封装与编码</dt>
          <dd>{p.codec}</dd>
        </div>
        <div className="span-2">
          <dt>建议码率</dt>
          <dd>{p.bitrate}</dd>
        </div>
      </dl>
      <p className="note-tip">{p.note}</p>
    </section>
  );
}

// === 通用持久化检查表 ===
export function CheckList({
  title,
  items,
  id,
  saved,
  update,
}: {
  title: string;
  items: string[];
  id: string;
  saved: Saved;
  update: (s: Partial<Saved>) => void;
}) {
  const done = items.filter((_, i) => saved.checks[`${id}-${i}`]).length;
  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">
            自查清单 · {done}/{items.length}
          </span>
          <h3>{title}</h3>
        </div>
        {done > 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              const next = { ...saved.checks };
              items.forEach((_, i) => delete next[`${id}-${i}`]);
              update({ checks: next });
            }}
          >
            清空勾选
          </button>
        )}
      </div>
      <div className="check-list">
        {items.map((text, i) => {
          const key = `${id}-${i}`;
          const checked = !!saved.checks[key];
          return (
            <label key={key} className={checked ? "is-done" : ""}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  update({ checks: { ...saved.checks, [key]: e.target.checked } })
                }
              />
              <span>{text}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

// === 第 9 章：10 道真实踩坑自测 ===
export function PracticalQuiz({
  saved,
  update,
  onJumpChapter,
}: {
  saved: Saved;
  update: (s: Partial<Saved>) => void;
  onJumpChapter: (index: number) => void;
}) {
  const answered = quizQuestions.filter((_, i) => saved.answers[i] !== undefined).length;
  const correct = quizQuestions.filter((q, i) => saved.answers[i] === q.correct).length;

  return (
    <section className="tool-card">
      <div className="tool-head">
        <div>
          <span className="eyebrow">
            综合自测 · 已答 {answered}/{quizQuestions.length}
            {saved.submitted ? ` · 答对 ${correct}/${quizQuestions.length}` : ""}
          </span>
          <h3>{quizQuestions.length} 道常见现场问题</h3>
        </div>
        <div className="btn-group">
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            打印手卡
          </button>
          {saved.submitted && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => update({ answers: {}, submitted: false })}
            >
              重新作答
            </button>
          )}
        </div>
      </div>

      <div className="quiz-list">
        {quizQuestions.map((item, i) => {
          const picked = saved.answers[i];
          const showResult = saved.submitted;
          const isOk = picked === item.correct;
          return (
            <div key={item.q} className="quiz-item">
              <p className="quiz-q">
                <span>{String(i + 1).padStart(2, "0")}</span>
                {item.q}
              </p>
              <div className="quiz-opts">
                {item.options.map((opt, j) => (
                  <button
                    key={opt}
                    type="button"
                    className={`quiz-opt${picked === j ? " is-picked" : ""}${
                      showResult && j === item.correct
                        ? " is-right"
                        : showResult && picked === j && j !== item.correct
                          ? " is-wrong"
                          : ""
                    }`}
                    onClick={() =>
                      update({ answers: { ...saved.answers, [i]: j } })
                    }
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {showResult && (
                <p className={`quiz-why${isOk ? " is-ok" : " is-warn"}`}>
                  <strong>{isOk ? "答对了。" : "选偏了。"}</strong>
                  {item.why}{" "}
                  <button
                    type="button"
                    className="inline-link"
                    onClick={() => onJumpChapter(item.chapter - 1)}
                  >
                    回第 {item.chapter} 章看一眼
                  </button>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="quiz-foot">
        <button
          type="button"
          className="btn-primary"
          disabled={answered < quizQuestions.length}
          onClick={() => update({ submitted: true })}
        >
          提交看解析
        </button>
        {answered < quizQuestions.length && (
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            还差 {quizQuestions.length - answered} 题
          </span>
        )}
      </div>

      {saved.submitted && (
        <div className={`verdict ${correct >= 12 ? "is-ok" : "is-warn"}`} style={{ marginTop: 14 }}>
          <strong>
            {correct >= 12
              ? `答对 ${correct} / ${quizQuestions.length} 题，日常跟队出活基本没问题了。`
              : `答对 ${correct} / ${quizQuestions.length} 题，把错题对应的章节再翻一眼。`}
          </strong>
          <p className="rescue-line">
            可以点右上角“打印手卡”，存一页 A4 备忘塞包里，现场想不起来参数随时查。
          </p>
        </div>
      )}
    </section>
  );
}
