import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  CameraVisualLab,
  FramingAndAxisLab,
  LightingStudioLab,
  EditingVisualLab,
} from "./VisualLabs";

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgAudience = `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`;
const imgVertical = `${import.meta.env.BASE_URL}assets/scenes/campus-vertical.webp`;
const markUrl = `${import.meta.env.BASE_URL}assets/by-press-mark.png`;

type Slide =
  | { kind: "cover"; chapter: number; num: string; title: string; subtitle: string }
  | { kind: "split"; chapter: number; eyebrow: string; title: string; bullets: string[]; img: string; tag: string }
  | { kind: "compare"; chapter: number; eyebrow: string; title: string; badTitle: string; badDesc: string; goodTitle: string; goodDesc: string }
  | { kind: "demo"; chapter: number; eyebrow: string; title: string; demo: "flicker" | "log" | "axis" | "lighting" | "jcut" };

export const pptSlides: Slide[] = [
  { kind: "cover", chapter: 0, num: "BY PRESS", title: "记者团视频培训课", subtitle: "北海艺术设计学院 · 十节实操课，按现场顺序往下讲。" },
  // 01
  { kind: "cover", chapter: 1, num: "01", title: "接任务与分工", subtitle: "出发前问清这五件事，现场少出岔子。" },
  {
    kind: "split", chapter: 1, eyebrow: "01 · 出发前", title: "五件事问清再背相机",
    bullets: ["开场时间、踩点时间和入场口", "只有一次的关键节点（揭牌 / 签约）", "发横屏 16:9 还是竖屏 9:16", "嘉宾的最终文字名单谁给", "初审交片时间与审核老师"],
    img: imgWide, tag: "A 机守稳 · B 机游走 · 收音戴耳机",
  },
  {
    kind: "compare", chapter: 1, eyebrow: "01 · 交接", title: "收工后别急着清卡",
    badTitle: "微信发原片并直接格式化", badDesc: "微信会严重压缩画质、丢元数据，以为别人存了就 format 容易丢片。",
    goodTitle: "原目录双备份，抽查能播再清卡", goodDesc: "硬盘 + 网盘至少存两处，核对文件数量并点开抽查几段。",
  },
  // 02
  { kind: "cover", chapter: 2, num: "02", title: "相机参数与曝光", subtitle: "先锁快门，再定光圈，最后调 ISO。" },
  {
    kind: "split", chapter: 2, eyebrow: "02 · 基准参数", title: "九成校园活动这样起步",
    bullets: ["分辨率 4K（留出微裁和防抖余量）", "帧率 30fps（慢动作切 60fps）", "快门≈帧率 2 倍倒数（室内频闪改 1/50s）", "白平衡锁固定 K 值，别让肤色乱跳"],
    img: imgWide, tag: "4K · 30fps · 1/50s · 4500K",
  },
  { kind: "demo", chapter: 2, eyebrow: "02 · 互动演示", title: "报告厅 LED 屏频闪对比", demo: "flicker" },
  { kind: "demo", chapter: 2, eyebrow: "02 · 互动演示", title: "拖动对比 Log 灰片与官方还原", demo: "log" },
  // 03
  { kind: "cover", chapter: 3, num: "03", title: "构图、景别与运镜", subtitle: "画面先站稳、留对空间，再考虑运镜。" },
  {
    kind: "split", chapter: 3, eyebrow: "03 · 五种景别", title: "隔着景别切不容易跳戏",
    bullets: ["全景：交代场地和人数", "中景：交代主体动作", "近景：眼睛落上三分线，留好视线空间", "特写与反应：用来藏跳切"],
    img: imgAudience, tag: "起幅定 2 秒 → 匀速动 → 落幅定 2 秒",
  },
  { kind: "demo", chapter: 3, eyebrow: "03 · 互动演示", title: "180° 轴线正反打示意", demo: "axis" },
  // 04
  { kind: "cover", chapter: 4, num: "04", title: "光线与布光", subtitle: "有方向、有明暗过渡，人脸看着才干净。" },
  {
    kind: "split", chapter: 4, eyebrow: "04 · 常用布光", title: "靠窗 45° 自然光与三点布光",
    bullets: ["没灯时把人带到窗边 45° 斜侧", "尽量避开正头顶直照灯和背对大窗", "主光 45° 塑形，辅光柔阴影，轮廓光分开背景", "留意眼睛里有一点反光"],
    img: imgAudience, tag: "主光 Key · 辅光 Fill · 轮廓光 Rim",
  },
  { kind: "demo", chapter: 4, eyebrow: "04 · 互动演示", title: "点击开关灯位看光影变化", demo: "lighting" },
  // 05
  { kind: "cover", chapter: 5, num: "05", title: "四大场景实拍", subtitle: "每个镜头稳住 5 到 8 秒，按五镜头抓齐。" },
  {
    kind: "split", chapter: 5, eyebrow: "05 · 揭牌签约", title: "提前卡在 45° 斜前方",
    bullets: ["提前 20 分钟拍空展厅和海报", "和平面摄影错开站位不挡画面", "动作开始前 5 秒先按录制", "B 机位补笔尖、印章和双手交接"],
    img: imgDetail, tag: "45° 斜前方 · F4 防虚焦",
  },
  {
    kind: "compare", chapter: 5, eyebrow: "05 · 真实底线", title: "万一关键动作漏拍了",
    badTitle: "请领导和嘉宾再揭一次", badDesc: "正式活动不喊重演，也不用往年画面顶替。",
    goodTitle: "如实沟通，用当天合影和成果画面补交代", goodDesc: "坦诚告知缺失，用真实展品、合影和现场气氛收尾。",
  },
  // 06
  { kind: "cover", chapter: 6, num: "06", title: "收音与现场采访", subtitle: "画面小抖还能看，声音听不清很难救。" },
  {
    kind: "compare", chapter: 6, eyebrow: "06 · 提问方式", title: "把宽泛问题换成具体的事",
    badTitle: "“参加这次活动你有什么感受？”", badDesc: "问得太空，对方很容易只答“收获很大、挺开心”。",
    goodTitle: "“刚才哪件事最费时间或印象深？”", goodDesc: "说完等 2 秒再接话，把干净尾音留给剪辑。",
  },
  {
    kind: "split", chapter: 6, eyebrow: "06 · 选麦与监听", title: "戴耳机盯紧 -12 dB 左右",
    bullets: ["领夹麦别胸口正中，线藏衣服里面", "户外套防风毛套，避开迎风站", "0 dB 破音后期很难修，留点余量", "换场地顺手录 10 秒安静底噪"],
    img: imgVertical, tag: "监听耳机 · Peak -12 dB",
  },
  // 07
  { kind: "cover", chapter: 7, num: "07", title: "挑素材与人物底线", subtitle: "真实、准确、得体比单纯清晰更重要。" },
  {
    kind: "split", chapter: 7, eyebrow: "07 · 四档粗筛", title: "进时间线前先花十分钟分类",
    bullets: ["A 必用：构图稳、对焦准、声音干净的核心镜头", "B 补位：空镜、手部细节、过渡镜头", "C 弃用：失焦、挡脸、尴尬定格（别删原件）", "X 禁发：隐私信息、错身份、跨时间拼接"],
    img: imgAudience, tag: "A 必用 · B 补位 · C 弃用 · X 禁发",
  },
  // 08
  { kind: "cover", chapter: 8, num: "08", title: "剪映实战与节奏", subtitle: "先决定给谁看，再决定开头放什么。" },
  { kind: "demo", chapter: 8, eyebrow: "08 · 互动演示", title: "播放对比 J-Cut / L-Cut 与硬切", demo: "jcut" },
  {
    kind: "split", chapter: 8, eyebrow: "08 · 安全区与音量", title: "发手机端避开底部和右侧按钮",
    bullets: ["底部 20% 会被账号名和文案遮住", "右侧 15% 会被点赞评论按钮压住", "人声 -6 ~ -12 dB，说话时 BGM -22 ~ -28 dB", "剪完拔耳机用手机外放再听一遍"],
    img: imgVertical, tag: "9:16 避开底部 20% 与右侧 15%",
  },
  // 09
  { kind: "cover", chapter: 9, num: "09", title: "存盘、导出与终检", subtitle: "目录统一、版本清晰，导完关软件通看一遍。" },
  {
    kind: "compare", chapter: 9, eyebrow: "09 · 目录命名", title: "统一 6 层目录，接手的人好看懂",
    badTitle: "桌面新建文件夹 / 最终不改版2.mp4", badDesc: "一周后分不清哪个是过审版，工程换电脑全丢链接。",
    goodTitle: "20261008_艺术展开幕 / V01 → V02 → V03", goodDesc: "01原始素材只读不改名，05样片递增保留，06成片存母版。",
  },
  {
    kind: "split", chapter: 9, eyebrow: "09 · 导出检查", title: "最后 60 秒用播放器完整看一遍",
    bullets: ["横屏：4K / 30fps / MP4 / H.264", "竖屏：新建 9:16 时间线重调构图", "盯黑帧、错别字、漏还原灰片和爆音", "核对发出去的是过审的版本号"],
    img: imgDetail, tag: "MP4 · H.264 · 30fps",
  },
  // 10
  { kind: "cover", chapter: 10, num: "10", title: "模拟任务与自测", subtitle: "合上 PPT 跑一遍 12 道自测，错哪道回哪章看一眼。" },
];

type Props = {
  initialChapter?: number;
  defaultDark: boolean;
  onClose: () => void;
};

export function PresentationMode({
  initialChapter = 0,
  defaultDark,
  onClose,
}: Props) {
  const startIdx = Math.max(0, pptSlides.findIndex((s) => s.chapter === initialChapter));
  const [idx, setIdx] = useState(startIdx);
  const [dark, setDark] = useState(defaultDark);
  const [overview, setOverview] = useState(false);
  const [idle, setIdle] = useState(false);
  const [isFs, setIsFs] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const slide = pptSlides[idx];
  const pct = ((idx + 1) / pptSlides.length) * 100;

  const go = useCallback((next: number) => {
    setIdx((prev) => {
      const clamped = Math.max(0, Math.min(pptSlides.length - 1, next));
      return clamped === prev ? prev : clamped;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) rootRef.current?.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const el = slideRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-anim]"),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.44, stagger: 0.055, ease: "power3.out", clearProps: "transform" },
      );
    }, slideRef);
    return () => ctx.revert();
  }, [idx]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input,select,textarea")) return;
      if (e.key === "Escape") {
        if (overview) setOverview(false);
        else onClose();
      } else if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        go(idx + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        go(idx - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(pptSlides.length - 1);
      else if (e.key.toLowerCase() === "g") setOverview((v) => !v);
      else if (e.key.toLowerCase() === "t") setDark((v) => !v);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    const onFsChange = () => setIsFs(!!document.fullscreenElement);
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFsChange);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, [idx, overview, go, onClose, toggleFullscreen]);

  useEffect(() => {
    const wake = () => {
      setIdle(false);
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setIdle(true), 3000);
    };
    wake();
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("keydown", wake);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`ppt-overlay${dark ? "" : " is-light"}`}
      role="dialog"
      aria-modal="true"
      aria-label="PPT 教学演示模式"
      onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 60) go(dx < 0 ? idx + 1 : idx - 1);
      }}
    >
      <div className="ppt-glow" aria-hidden="true" />
      <div className="ppt-progress"><i style={{ width: `${pct}%` }} /></div>

      <div className="ppt-topbar">
        <div className="ppt-brand">
          <img src={markUrl} alt="" />
          <span>BY PRESS</span>
        </div>
        <span className="mono" style={{ opacity: 0.72 }}>
          {slide.chapter === 0 ? "导览" : `CH ${String(slide.chapter).padStart(2, "0")}`} · {idx + 1} / {pptSlides.length}
        </span>
      </div>

      <main className="ppt-stage">
        <div ref={slideRef} key={idx} className="ppt-slide">
          {slide.kind === "cover" && (
            <div className="ppt-cover">
              <div data-anim className="ppt-chapter-num">{slide.num}</div>
              <h2 data-anim>{slide.title}</h2>
              <p data-anim>{slide.subtitle}</p>
            </div>
          )}

          {slide.kind === "split" && (
            <div className="ppt-split">
              <div>
                <span data-anim className="ppt-eyebrow">{slide.eyebrow}</span>
                <h2 data-anim>{slide.title}</h2>
                <ul className="ppt-bullets">
                  {slide.bullets.map((b) => <li data-anim key={b}>{b}</li>)}
                </ul>
              </div>
              <div data-anim className="ppt-media">
                <img src={slide.img} alt={slide.title} />
                <span className="ppt-media-tag">{slide.tag}</span>
              </div>
            </div>
          )}

          {slide.kind === "compare" && (
            <div className="ppt-compare">
              <span data-anim className="ppt-eyebrow">{slide.eyebrow}</span>
              <h2 data-anim>{slide.title}</h2>
              <div className="ppt-compare-grid">
                <div data-anim className="ppt-cmp-card is-bad">
                  <span>容易出错的做法</span>
                  <strong>{slide.badTitle}</strong>
                  <p>{slide.badDesc}</p>
                </div>
                <div data-anim className="ppt-cmp-card is-good">
                  <span>建议的做法</span>
                  <strong>{slide.goodTitle}</strong>
                  <p>{slide.goodDesc}</p>
                </div>
              </div>
            </div>
          )}

          {slide.kind === "demo" && (
            <div className="ppt-demo">
              <span data-anim className="ppt-eyebrow">{slide.eyebrow}</span>
              <h2 data-anim>{slide.title}</h2>
              <div data-anim className="ppt-demo-embed">
                {slide.demo === "flicker" && <CameraVisualLab embedTab="flicker" />}
                {slide.demo === "log" && <CameraVisualLab embedTab="log" />}
                {slide.demo === "axis" && <FramingAndAxisLab embedTab="axis" />}
                {slide.demo === "lighting" && <LightingStudioLab embed />}
                {slide.demo === "jcut" && <EditingVisualLab embed />}
              </div>
            </div>
          )}
        </div>
      </main>

      <div className={`ppt-dock${idle && !overview ? " is-idle" : ""}`}>
        <button type="button" onClick={() => go(idx - 1)} disabled={idx === 0} title="上一页 (←)" aria-label="上一页">
          <svg className="icon" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <span className="ppt-counter">{String(idx + 1).padStart(2, "0")} / {String(pptSlides.length).padStart(2, "0")}</span>
        <button type="button" onClick={() => go(idx + 1)} disabled={idx === pptSlides.length - 1} title="下一页 (→)" aria-label="下一页">
          <svg className="icon" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <button type="button" onClick={() => setOverview((v) => !v)} title="总览网格 (G)" aria-label="总览网格">
          <svg className="icon" viewBox="0 0 24 24">
            <rect x="4" y="4" width="6" height="6" rx="1.2" /><rect x="14" y="4" width="6" height="6" rx="1.2" />
            <rect x="4" y="14" width="6" height="6" rx="1.2" /><rect x="14" y="14" width="6" height="6" rx="1.2" />
          </svg>
        </button>
        <button type="button" onClick={() => setDark((v) => !v)} title="切换深浅主题 (T)" aria-label="切换深浅主题">
          <svg className="icon" viewBox="0 0 24 24">
            {dark ? (
              <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" /></>
            ) : (
              <path d="M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z" />
            )}
          </svg>
        </button>
        <button type="button" onClick={toggleFullscreen} title="全屏放映 (F)" aria-label="全屏放映">
          <svg className="icon" viewBox="0 0 24 24">
            {isFs ? (
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            ) : (
              <path d="M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4m0 6v4a1 1 0 0 1-1 1h-4m-6 0H5a1 1 0 0 1-1-1v-4" />
            )}
          </svg>
        </button>
        <button type="button" onClick={onClose} title="退出演示 (Esc)" aria-label="退出演示">
          <svg className="icon" viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6" /></svg>
        </button>
      </div>

      {overview && (
        <div className="ppt-overview">
          <div className="ppt-ov-head">
            <strong style={{ fontSize: 18 }}>幻灯片总览 · 共 {pptSlides.length} 页（按 G 或 Esc 关闭）</strong>
            <button type="button" className="btn-ghost" onClick={() => setOverview(false)}>返回放映</button>
          </div>
          <div className="ppt-ov-grid">
            {pptSlides.map((s, i) => (
              <button
                key={`${s.chapter}-${i}`}
                type="button"
                className={`ppt-ov-item${i === idx ? " is-now" : ""}`}
                onClick={() => { setIdx(i); setOverview(false); }}
              >
                <small>{String(i + 1).padStart(2, "0")} · {s.chapter === 0 ? "封面" : `CH ${String(s.chapter).padStart(2, "0")}`}</small>
                <strong>{s.title}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
