import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  CameraVisualLab,
  FramingAndAxisLab,
  EditingVisualLab,
} from "./VisualLabs";

const imgWide = `${import.meta.env.BASE_URL}assets/scenes/stage-wide.webp`;
const imgDetail = `${import.meta.env.BASE_URL}assets/scenes/stage-detail.webp`;
const imgAudience = `${import.meta.env.BASE_URL}assets/scenes/audience-reaction.webp`;
const imgVertical = `${import.meta.env.BASE_URL}assets/scenes/campus-vertical.webp`;
const markUrl = `${import.meta.env.BASE_URL}assets/by-press-mark.png`;

type Slide =
  | {
      kind: "cover";
      chapter: number;
      num: string;
      title: string;
      subtitle: string;
    }
  | {
      kind: "split";
      chapter: number;
      eyebrow: string;
      title: string;
      bullets: string[];
      img: string;
      tag: string;
    }
  | {
      kind: "compare";
      chapter: number;
      eyebrow: string;
      title: string;
      badTitle: string;
      badDesc: string;
      goodTitle: string;
      goodDesc: string;
    }
  | {
      kind: "demo";
      chapter: number;
      eyebrow: string;
      title: string;
      demo: "flicker" | "log" | "axis" | "jcut";
    };

export const pptSlides: Slide[] = [
  {
    kind: "cover",
    chapter: 0,
    num: "BY PRESS",
    title: "记者团视频制作实战课",
    subtitle: "北海艺术设计学院 · 九个模块，讲人话、能落地、上场不慌。",
  },
  // Ch 1
  {
    kind: "cover",
    chapter: 1,
    num: "01",
    title: "接任务与小组分工",
    subtitle: "出发前问清楚五分钟，比现场多拍两小时管用。",
  },
  {
    kind: "split",
    chapter: 1,
    eyebrow: "01 · 出发前 5 分钟",
    title: "这五件事没问清，先别背相机出门",
    bullets: [
      "几点开场、提前多久踩点、走哪个门",
      "只有一次的关键节点（揭牌 / 签约 / 颁奖）",
      "发横屏 16:9 还是竖屏 9:16",
      "领导与嘉宾的最终文字名单谁提供",
      "初审交片时间与最终审核老师",
    ],
    img: imgWide,
    tag: "A机守稳 · B机游走 · 收音盯耳机",
  },
  {
    kind: "compare",
    chapter: 1,
    eyebrow: "01 · 交接底线",
    title: "收工之后，这一步最容易丢片",
    badTitle: "拍完直接微信发原片并清卡",
    badDesc: "微信严重压画质、丢元数据；以为别人存了就把卡格式化，素材彻底消失。",
    goodTitle: "整卡原目录双备份，抽查能播再清卡",
    goodDesc: "电脑硬盘 + 网盘至少两处完整拷贝，按文件数核对，开头中间结尾各点开看一眼。",
  },
  // Ch 2
  {
    kind: "cover",
    chapter: 2,
    num: "02",
    title: "相机参数与曝光色彩",
    subtitle: "记住一套 30 秒起手参数，避开频闪、过曝和灰片坑。",
  },
  {
    kind: "split",
    chapter: 2,
    eyebrow: "02 · 起手基准",
    title: "九成校园活动直接抄这组",
    bullets: [
      "分辨率 4K（后期还能微裁救构图）",
      "帧率 30fps（慢动作切 60fps）",
      "快门≈帧率 2 倍倒数（室内频闪改 1/50s）",
      "白平衡手动锁死固定 K 值，关掉 AWB",
    ],
    img: imgWide,
    tag: "4K · 30fps · 1/50s · 4500K",
  },
  {
    kind: "demo",
    chapter: 2,
    eyebrow: "02 · 现场互动演示",
    title: "为什么礼堂 LED 屏必须锁 1/50s？",
    demo: "flicker",
  },
  {
    kind: "demo",
    chapter: 2,
    eyebrow: "02 · 现场互动演示",
    title: "拖动中线看 Log 灰片与官方还原",
    demo: "log",
  },
  // Ch 3
  {
    kind: "cover",
    chapter: 3,
    num: "03",
    title: "构图、景别与稳镜",
    subtitle: "画面先站稳、留对空间，再谈运镜和高级感。",
  },
  {
    kind: "split",
    chapter: 3,
    eyebrow: "03 · 五种景别",
    title: "隔着景别切，片子自然丝滑",
    bullets: [
      "全景：交代在哪儿、来了多少人",
      "中景：交代谁在干什么核心动作",
      "近景：眼睛落上三分线，留好视线空间",
      "特写与反应：藏跳切、拉节奏的救命神器",
    ],
    img: imgAudience,
    tag: "全景 → 中景 → 近景 → 特写 → 反应",
  },
  {
    kind: "demo",
    chapter: 3,
    eyebrow: "03 · 现场互动演示",
    title: "180° 轴线：别让两个人像各看各的墙",
    demo: "axis",
  },
  // Ch 4
  {
    kind: "cover",
    chapter: 4,
    num: "04",
    title: "四大校园场景实拍",
    subtitle: "每个镜头稳住数够 5–8 秒，剪辑能省一半命。",
  },
  {
    kind: "split",
    chapter: 4,
    eyebrow: "04 · 揭牌签约打法",
    title: "卡在 45° 斜前方，动作前 5 秒先按录制",
    bullets: [
      "提前 20 分钟拍完空展厅、海报与红绸",
      "和平面摄影师提前沟通，不挡正面机位",
      "动作结束合影完再多留 5 秒余量",
      "B 机位补笔尖落纸、印章与双手交接",
    ],
    img: imgDetail,
    tag: "45° 斜前方 · F4 防虚焦",
  },
  {
    kind: "compare",
    chapter: 4,
    eyebrow: "04 · 新闻真实底线",
    title: "如果关键动作不小心漏拍了",
    badTitle: "跑去台上喊“老师能再揭一次吗”",
    badDesc: "正式活动绝不喊重演，更不能拿去年活动画面凑数冒充。",
    goodTitle: "如实沟通，用真实合影与成果镜头交代",
    goodDesc: "坦诚告知负责人缺失情况，用当天的展品细节、合影与氛围画面补足信息。",
  },
  // Ch 5
  {
    kind: "cover",
    chapter: 5,
    num: "05",
    title: "收音与现场采访",
    subtitle: "画面糊一点能救，声音炸了神仙也救不回来。",
  },
  {
    kind: "compare",
    chapter: 5,
    eyebrow: "05 · 提问改造",
    title: "别再问“你有什么感受”了",
    badTitle: "“参加这次活动你有什么感受？”",
    badDesc: "太宽泛，受访者脑子一空白只能背“收获很大、非常开心”。",
    goodTitle: "“刚才哪个瞬间最让你紧张或觉得值？”",
    goodDesc: "换成具体小事与细节，再微笑等 2 秒收尾音，自然又有人味。",
  },
  {
    kind: "split",
    chapter: 5,
    eyebrow: "05 · 监听铁律",
    title: "插耳机盯电平，峰值落在 -12 dB 附近",
    bullets: [
      "领夹麦别胸口正中，线从衣服内侧藏好",
      "户外必须套毛绒防风套，避开迎风站位",
      "低于 -36 dB 硬拉会爆底噪，0 dB 爆音直接报废",
      "每换场地顺手录 10 秒安静的空气底噪",
    ],
    img: imgVertical,
    tag: "监听耳机 · Peak -12 dB",
  },
  // Ch 6
  {
    kind: "cover",
    chapter: 6,
    num: "06",
    title: "挑素材与人物底线",
    subtitle: "清晰不是唯一标准，真实、准确、得体更要紧。",
  },
  {
    kind: "split",
    chapter: 6,
    eyebrow: "06 · 四档快筛",
    title: "进时间线前先花十分钟分好类",
    bullets: [
      "A 必用：构图稳、对焦准、声音干净的核心镜头",
      "B 补位：空镜、手部细节、轻微晃动过渡镜头",
      "C 弃用：失焦、穿帮、尴尬眨眼表情（原件别删）",
      "X 禁发：涉隐私、错身份、跨时间拼接画面",
    ],
    img: imgAudience,
    tag: "A 必用 · B 补位 · C 弃用 · X 禁发",
  },
  // Ch 7
  {
    kind: "cover",
    chapter: 7,
    num: "07",
    title: "剪映实战与节奏",
    subtitle: "别一打开软件就加转场，先让片子顺畅看懂。",
  },
  {
    kind: "demo",
    chapter: 7,
    eyebrow: "07 · 现场互动演示",
    title: "播放体验 J-Cut / L-Cut 与硬切的区别",
    demo: "jcut",
  },
  {
    kind: "split",
    chapter: 7,
    eyebrow: "07 · 竖屏安全区",
    title: "发抖音和视频号，别让文案挡住脸和字",
    bullets: [
      "底部约 20% 会被账号名与简介文案遮挡",
      "右侧约 15% 会被点赞评论转发按钮盖住",
      "人声峰值 -6 ~ -12 dB，说话时 BGM 压 -22 ~ -28 dB",
      "剪完拔掉耳机，用手机外放再听一遍",
    ],
    img: imgVertical,
    tag: "9:16 避开底部 20% 与右侧 15%",
  },
  // Ch 8
  {
    kind: "cover",
    chapter: 8,
    num: "08",
    title: "存盘、导出与终检",
    subtitle: "消灭“终版_最终不改2.mp4”，进度 100% 不代表能发。",
  },
  {
    kind: "compare",
    chapter: 8,
    eyebrow: "08 · 文件与命名",
    title: "统一 6 层目录，接手人一秒看懂",
    badTitle: "桌面新建文件夹 / 最终不改版2.mp4",
    badDesc: "一周后自己都分不清发的是哪一版，工程换台电脑直接全红条。",
    goodTitle: "20261008_艺术展开幕 / V01 → V02 → V03",
    goodDesc: "01原始素材只读不改名，05交审样片递增保留，06最终成片存母版与链接。",
  },
  {
    kind: "split",
    chapter: 8,
    eyebrow: "08 · 导出预设",
    title: "发片前脱开剪辑软件完整看一遍",
    bullets: [
      "横屏：4K / 30fps / MP4 / H.264（35–50 Mbps）",
      "竖屏：新建 9:16 时间线重调构图，别直接拉伸",
      "盯黑帧、闪帧、错别字、漏还原灰片和爆音",
      "确认发出去的是最终过审版本号",
    ],
    img: imgDetail,
    tag: "MP4 · H.264 · 30fps",
  },
  // Ch 9
  {
    kind: "cover",
    chapter: 9,
    num: "09",
    title: "实战演练与收尾",
    subtitle: "合上 PPT 跑一遍 10 道踩坑题，下一场活动稳稳上岗。",
  },
];

type Props = {
  initialChapter?: number; // 0 = cover, 1..9 = jump to chapter cover
  defaultDark: boolean;
  onClose: () => void;
};

export function PresentationMode({
  initialChapter = 0,
  defaultDark,
  onClose,
}: Props) {
  const startIdx = Math.max(
    0,
    pptSlides.findIndex((s) => s.chapter === initialChapter),
  );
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
    if (!document.fullscreenElement) {
      rootRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // GSAP crisp Keynote entrance on every slide switch
  useEffect(() => {
    const el = slideRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll("[data-anim]");
      gsap.fromTo(
        targets,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, slideRef);
    return () => ctx.revert();
  }, [idx]);

  // Lock body scroll & handle keyboard controls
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
      } else if (e.key === "Home") {
        go(0);
      } else if (e.key === "End") {
        go(pptSlides.length - 1);
      } else if (e.key.toLowerCase() === "g") {
        setOverview((v) => !v);
      } else if (e.key.toLowerCase() === "t") {
        setDark((v) => !v);
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      }
    };

    const onFsChange = () => setIsFs(!!document.fullscreenElement);

    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFsChange);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [idx, overview, go, onClose, toggleFullscreen]);

  // Auto-dim dock after 3s idle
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
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 60) {
          go(dx < 0 ? idx + 1 : idx - 1);
        }
      }}
    >
      <div className="ppt-glow" aria-hidden="true" />
      <div className="ppt-progress">
        <i style={{ width: `${pct}%` }} />
      </div>

      <div className="ppt-topbar">
        <div className="ppt-brand">
          <img src={markUrl} alt="" />
          <span>BY PRESS</span>
        </div>
        <span className="mono" style={{ opacity: 0.72 }}>
          {slide.chapter === 0 ? "培训导览" : `CH 0${slide.chapter}`} · {idx + 1} / {pptSlides.length}
        </span>
      </div>

      <main className="ppt-stage">
        <div ref={slideRef} key={idx} className="ppt-slide">
          {slide.kind === "cover" && (
            <div className="ppt-cover">
              <div data-anim className="ppt-chapter-num">
                {slide.num}
              </div>
              <h2 data-anim>{slide.title}</h2>
              <p data-anim>{slide.subtitle}</p>
            </div>
          )}

          {slide.kind === "split" && (
            <div className="ppt-split">
              <div>
                <span data-anim className="ppt-eyebrow">
                  {slide.eyebrow}
                </span>
                <h2 data-anim>{slide.title}</h2>
                <ul className="ppt-bullets">
                  {slide.bullets.map((b) => (
                    <li data-anim key={b}>
                      {b}
                    </li>
                  ))}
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
              <span data-anim className="ppt-eyebrow">
                {slide.eyebrow}
              </span>
              <h2 data-anim>{slide.title}</h2>
              <div className="ppt-compare-grid">
                <div data-anim className="ppt-cmp-card is-bad">
                  <span>现场最容易翻车</span>
                  <strong>{slide.badTitle}</strong>
                  <p>{slide.badDesc}</p>
                </div>
                <div data-anim className="ppt-cmp-card is-good">
                  <span>老队员标准做法</span>
                  <strong>{slide.goodTitle}</strong>
                  <p>{slide.goodDesc}</p>
                </div>
              </div>
            </div>
          )}

          {slide.kind === "demo" && (
            <div className="ppt-demo">
              <span data-anim className="ppt-eyebrow">
                {slide.eyebrow}
              </span>
              <h2 data-anim>{slide.title}</h2>
              <div data-anim className="ppt-demo-embed">
                {slide.demo === "flicker" && <CameraVisualLab embedTab="flicker" />}
                {slide.demo === "log" && <CameraVisualLab embedTab="log" />}
                {slide.demo === "axis" && <FramingAndAxisLab embedTab="axis" />}
                {slide.demo === "jcut" && <EditingVisualLab embed />}
              </div>
            </div>
          )}
        </div>
      </main>

      <div className={`ppt-dock${idle && !overview ? " is-idle" : ""}`}>
        <button
          type="button"
          onClick={() => go(idx - 1)}
          disabled={idx === 0}
          title="上一页 (←)"
          aria-label="上一页"
        >
          <svg className="icon" viewBox="0 0 24 24">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <span className="ppt-counter">
          {String(idx + 1).padStart(2, "0")} / {String(pptSlides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => go(idx + 1)}
          disabled={idx === pptSlides.length - 1}
          title="下一页 (→)"
          aria-label="下一页"
        >
          <svg className="icon" viewBox="0 0 24 24">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setOverview((v) => !v)}
          title="总览网格 (G)"
          aria-label="总览网格"
        >
          <svg className="icon" viewBox="0 0 24 24">
            <rect x="4" y="4" width="6" height="6" rx="1.2" />
            <rect x="14" y="4" width="6" height="6" rx="1.2" />
            <rect x="4" y="14" width="6" height="6" rx="1.2" />
            <rect x="14" y="14" width="6" height="6" rx="1.2" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setDark((v) => !v)}
          title="切换深浅主题 (T)"
          aria-label="切换深浅主题"
        >
          <svg className="icon" viewBox="0 0 24 24">
            {dark ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
              </>
            ) : (
              <path d="M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          title="全屏放映 (F)"
          aria-label="全屏放映"
        >
          <svg className="icon" viewBox="0 0 24 24">
            {isFs ? (
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            ) : (
              <path d="M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4m0 6v4a1 1 0 0 1-1 1h-4m-6 0H5a1 1 0 0 1-1-1v-4" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={onClose}
          title="退出演示 (Esc)"
          aria-label="退出演示"
        >
          <svg className="icon" viewBox="0 0 24 24">
            <path d="M6 6l12 12M6 18L18 6" />
          </svg>
        </button>
      </div>

      {overview && (
        <div className="ppt-overview">
          <div className="ppt-ov-head">
            <strong style={{ fontSize: 18 }}>
              幻灯片总览 · 共 {pptSlides.length} 页（按 G 或 Esc 关闭）
            </strong>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setOverview(false)}
            >
              返回放映
            </button>
          </div>
          <div className="ppt-ov-grid">
            {pptSlides.map((s, i) => (
              <button
                key={`${s.chapter}-${i}`}
                type="button"
                className={`ppt-ov-item${i === idx ? " is-now" : ""}`}
                onClick={() => {
                  setIdx(i);
                  setOverview(false);
                }}
              >
                <small>
                  {String(i + 1).padStart(2, "0")} ·{" "}
                  {s.chapter === 0 ? "封面" : `CH 0${s.chapter}`}
                </small>
                <strong>{s.title}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
