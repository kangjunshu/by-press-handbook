import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  CameraVisualLab,
  FramingAndAxisLab,
  LightingStudioLab,
  EditingVisualLab,
} from "./VisualLabs";
import { AerialFpvLab, PackagingStyleLab } from "./GearAndSpecLabs";
import { DaVinciNodeLab, ObsLiveLab } from "./ProWorkflowLabs";

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgAudience = `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`;
const imgVertical = `${import.meta.env.BASE_URL}assets/scenes/campus-vertical.webp`;
const imgObs = `${import.meta.env.BASE_URL}assets/scenes/obs-live-desk.webp`;
const imgGrade = `${import.meta.env.BASE_URL}assets/scenes/color-grading-suite.webp`;
const imgSports = `${import.meta.env.BASE_URL}assets/scenes/sports-track-action.webp`;
const markUrl = `${import.meta.env.BASE_URL}assets/by-press-mark.png`;

type Slide =
  | { kind: "cover"; chapter: number; num: string; title: string; subtitle: string }
  | { kind: "split"; chapter: number; eyebrow: string; title: string; bullets: string[]; img: string; tag: string }
  | { kind: "compare"; chapter: number; eyebrow: string; title: string; badTitle: string; badDesc: string; goodTitle: string; goodDesc: string }
  | { kind: "demo"; chapter: number; eyebrow: string; title: string; demo: "flicker" | "log" | "axis" | "lighting" | "aerial" | "packaging" | "jcut" | "davinci" | "obs" };

export const pptSlides: Slide[] = [
  { kind: "cover", chapter: 0, num: "BY PRESS", title: "记者团视频培训课", subtitle: "十五节实操课，涵盖拍摄、航拍、包装、剪映、达芬奇、PR 与 OBS 直播。" },
  // 01
  { kind: "cover", chapter: 1, num: "01", title: "接任务与电源纪律", subtitle: "出发前问清五件事，确认电池和高速卡都备足。" },
  {
    kind: "split", chapter: 1, eyebrow: "01 · 出发前", title: "五件事问清，电池至少备三块",
    bullets: ["开场时间、踩点时间和入场口", "只有一次的关键节点（揭牌 / 冲线）", "横屏 16:9 还是竖屏 9:16", "最终文字名单与审核老师", "大型活动备 3 块满电电池，收工当天充"],
    img: imgWide, tag: "电池满电 · 高速卡 · 快拆板",
  },
  // 02
  { kind: "cover", chapter: 2, num: "02", title: "相机 M 档与滤镜", subtitle: "先锁快门，再定光圈，最后调 ISO，滤镜别乱加。" },
  {
    kind: "split", chapter: 2, eyebrow: "02 · 滤镜与双原生 ISO", title: "晴天上 ND，新闻别用重黑柔",
    bullets: ["S5M2 V-Log 双原生 ISO 为 640 与 4000", "室内频闪把快门切 1/50s 或 1/100s", "ND 压晴天曝光，CPL 消玻璃水面反光", "正式新闻禁用重黑柔，避免高光发雾变脏"],
    img: imgWide, tag: "4K · 30fps · 1/50s · 手动 K 值",
  },
  { kind: "demo", chapter: 2, eyebrow: "02 · 互动演示", title: "报告厅 LED 屏频闪对比", demo: "flicker" },
  { kind: "demo", chapter: 2, eyebrow: "02 · 互动演示", title: "拖动对比 Log 灰片与官方还原", demo: "log" },
  // 03
  { kind: "cover", chapter: 3, num: "03", title: "稳定器、脚架与 Pocket", subtitle: "提壶锁死、快拆板归位、严禁抱展开脚架跑步。" },
  {
    kind: "compare", chapter: 3, eyebrow: "03 · 防摔纪律", title: "最常见的两次摔机原因",
    badTitle: "提壶没锁死 / 抱脚架跑步", badDesc: "插上手柄没拽一下确认卡死，或者顶着相机抱展开脚架跑。",
    goodTitle: "二次拉扯锁扣，转移先收脚架", goodDesc: "调平看电子水平仪，快拆板固定归位，Pocket 非必要不用并稳住 Z 轴。",
  },
  // 04
  { kind: "cover", chapter: 4, num: "04", title: "构图景别与新闻摄影", subtitle: "横平竖直、留对空间，图与视频错开站位。" },
  {
    kind: "split", chapter: 4, eyebrow: "04 · 景别与拍照", title: "五种景别配齐，连拍挑自然瞬间",
    bullets: ["全景、中景、近景、特写、反应镜头", "运镜起幅停 2 秒 → 匀速动 → 落幅停 2 秒", "平面拍照占正面时，视频站 45° 斜前方", "大合影连拍防闭眼，RAW + JPG 双存"],
    img: imgAudience, tag: "横平竖直 · 电子水平仪",
  },
  { kind: "demo", chapter: 4, eyebrow: "04 · 互动演示", title: "180° 轴线正反打示意", demo: "axis" },
  // 05
  { kind: "cover", chapter: 5, num: "05", title: "光线与布光", subtitle: "有方向、有明暗过渡，人脸看着才干净。" },
  { kind: "demo", chapter: 5, eyebrow: "05 · 互动演示", title: "点击开关灯位看光影变化", demo: "lighting" },
  // 06
  { kind: "cover", chapter: 6, num: "06", title: "航拍与穿越机", subtitle: "缓缓推杆，看清 DJI Fly 避障，夜景别开 60 帧。" },
  { kind: "demo", chapter: 6, eyebrow: "06 · 互动演示", title: "DJI Fly 夜间与避障失效模拟", demo: "aerial" },
  {
    kind: "compare", chapter: 6, eyebrow: "06 · Avata 2 穿越机", title: "不要把它当成普通航拍机",
    badTitle: "默认有前向和侧向主动避障", badDesc: "Avata 2 没有前/侧向避障，夜间连下视和后视定位也会失效。",
    goodTitle: "先练模拟器，鸡腿控轻扣扳机", goodDesc: "双击解锁、长按起飞，手腕微倾转向，飞手目视判断前方距离。",
  },
  // 07
  { kind: "cover", chapter: 7, num: "07", title: "六大场景与宣传片脚本", subtitle: "拍活动靠踩点，拍宣传片先写脚本再出门。" },
  {
    kind: "split", chapter: 7, eyebrow: "07 · 运动会与脚本", title: "终点 45° 警戒线外，60fps 抓冲线",
    bullets: ["运动会站在终点斜前方 45° 外，严禁横穿跑道", "田径冲线和跳高切 60fps 配 1/120s", "宣传片提前列分镜表并顺场踩点", "揭牌漏拍绝不喊领导重演"],
    img: imgSports, tag: "45° 安全线 · 先写脚本",
  },
  // 08
  { kind: "cover", chapter: 8, num: "08", title: "收音与大疆麦接线", subtitle: "插对红色 MIC 孔，开启 -6 dB 安全音轨。" },
  {
    kind: "split", chapter: 8, eyebrow: "08 · 接线与监听", title: "戴耳机盯紧 -12 dB 左右",
    bullets: ["RX 用 3.5mm TRS 线接红色 MIC 孔", "压低相机机内增益，避免双重拉满爆音", "开启 -6 dB 安全音轨做双保险", "户外套防风毛套，换场地录 10 秒底噪"],
    img: imgVertical, tag: "TRS 线 · 安全音轨 -6 dB",
  },
  // 09
  { kind: "cover", chapter: 9, num: "09", title: "挑素材与形象敏感性", subtitle: "真实、得体、没隐患比单纯清晰更重要。" },
  {
    kind: "split", chapter: 9, eyebrow: "09 · 四档与分寸", title: "优先选择得体自然的校园画面",
    bullets: ["A 必用 / B 补位 / C 弃用 / X 禁发", "特写优先给着装自然、精神面貌积极的同学", "排查背景隐私表格、横幅和未授权标志", "人名头衔只认主办方最终文字名单"],
    img: imgAudience, tag: "真实 · 得体 · 准确",
  },
  // 10
  { kind: "cover", chapter: 10, num: "10", title: "包装规范、选歌与共创", subtitle: "透明校徽留边距，正黑配轻阴影，抖音共创每月 4 次。" },
  { kind: "demo", chapter: 10, eyebrow: "10 · 互动演示", title: "校徽边距与字体阴影实时对比", demo: "packaging" },
  {
    kind: "compare", chapter: 10, eyebrow: "10 · 选歌与平台", title: "配乐克制积极，算好共创次数",
    badTitle: "乱用不搭的歌，不查外文歌词", badDesc: "节奏和调性违和，或随手浪费每月仅 4 次的共创发起名额。",
    goodTitle: "核对外文歌词，重点稿件用共创", goodDesc: "抖音原生共创发起方每月最多 4 次，被邀请方不限次数。",
  },
  // 11
  { kind: "cover", chapter: 11, num: "11", title: "剪映多机位、AU 与对色", subtitle: "一键波形对齐省时间，导出后电脑和 iPhone 各看一遍。" },
  { kind: "demo", chapter: 11, eyebrow: "11 · 互动演示", title: "J-Cut / L-Cut 与硬切对比", demo: "jcut" },
  {
    kind: "split", chapter: 11, eyebrow: "11 · 后期关键步骤", title: "AU 轻度降噪与显示器色彩对位",
    bullets: ["剪映全选右键「音频同步 / 多机位序列」", "AU 捕获底噪后降噪 40%–60%，别拉 100%", "动态压限 -18~-24dB，匹配响度 -14.0 LUFS", "Mini LED / OLED 调色，传 iPhone 再对色"],
    img: imgGrade, tag: "随时保存备份 · 整理轨道",
  },
  // 12
  { kind: "cover", chapter: 12, num: "12", title: "达芬奇剪辑与调色", subtitle: "先锁项目帧率，再用 CST 和 5 节点树做科学还原。" },
  { kind: "demo", chapter: 12, eyebrow: "12 · 互动演示", title: "标准 5 节点调色树与实时示波器", demo: "davinci" },
  // 13
  { kind: "cover", chapter: 13, num: "13", title: "PR 代理与多机位", subtitle: "4K 卡顿就开 Proxy，多机位用音频同步按 1/2/3 切镜。" },
  {
    kind: "split", chapter: 13, eyebrow: "13 · Premiere Pro 工作流", title: "代理流畅剪辑，导出自动回原片",
    bullets: ["全选 4K 右键 → 代理 → ProRes Proxy", "点亮节目监视器蓝色「切换代理」按钮", "创建多机位源序列 → 音频同步 → 1/2/3 实时切镜", "注意 PR 切断快捷键是 Ctrl/Cmd+K"],
    img: imgDetail, tag: "Proxy · Adjustment Layer · Ctrl+K",
  },
  // 14
  { kind: "cover", chapter: 14, num: "14", title: "OBS Studio 活动直播", subtitle: "Clean HDMI + 假电池，CBR 固定码率，关键帧 2 秒。" },
  { kind: "demo", chapter: 14, eyebrow: "14 · 互动演示", title: "Clean HDMI、CBR 体检与 Sync Offset", demo: "obs" },
  {
    kind: "split", chapter: 14, eyebrow: "14 · 直播彩排与应急", title: "提前一天压测，同步本地留底",
    bullets: ["1080p30 推荐 CBR 4000–6000 kbps，1080p60 6000–8000", "推流码率不超过实测上行带宽 60%", "拍手数帧数调 Sync Offset，压进 ±80ms", "插有线网 + 备 5G 热点 + 本地同步录制"],
    img: imgObs, tag: "Clean HDMI · CBR · 关键帧 2s",
  },
  // 15
  { kind: "cover", chapter: 15, num: "15", title: "存储传输、终检与自测", subtitle: "禁用 V10 卡，用 USB4/雷电 4 线，先点安全推出再拔线。" },
  {
    kind: "compare", chapter: 15, eyebrow: "15 · 防丢卡铁律", title: "最后一步别毁了整场素材",
    badTitle: "V10 慢卡 + 进度到 100% 硬拔线", badDesc: "慢卡易断录，直接硬拔容易损毁整张卡分区表。",
    goodTitle: "V30/V60 + USB4 + 先点推出磁盘", goodDesc: "命名加拍摄者姓名缩写（如 KJS），完成 18 道自测收工。",
  },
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
                {slide.demo === "aerial" && <AerialFpvLab embed />}
                {slide.demo === "packaging" && <PackagingStyleLab embed />}
                {slide.demo === "jcut" && <EditingVisualLab embed />}
                {slide.demo === "davinci" && <DaVinciNodeLab embed />}
                {slide.demo === "obs" && <ObsLiveLab embed />}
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
