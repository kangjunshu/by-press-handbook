import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chapters, shootChecks, audioChecks, deliveryChecks } from "./content";
import { SilkCanvas } from "./SilkCanvas";
import {
  CameraVisualLab,
  FramingAndAxisLab,
  LightingStudioLab,
  AudioInterviewLab,
  EditingVisualLab,
} from "./VisualLabs";
import {
  BriefingChatSim,
  StagePositionSandpit,
  PreFlightBugHunt,
} from "./ScenarioLabs";
import {
  S5M2ManualGuide,
  RigSafetyDeck,
  AerialFpvLab,
  DjiMicHookupGuide,
  PackagingStyleLab,
  PostWorkflowLab,
  StorageHardwareCard,
} from "./GearAndSpecLabs";
import { DaVinciNodeLab, PremiereFlowLab, ObsLiveLab } from "./ProWorkflowLabs";
import {
  TaskBriefBuilder,
  CameraFieldGuide,
  ShotListPlanner,
  ReviewDrill,
  EditToolkit,
  FolderNamingTool,
  ExportPresetCard,
  CheckList,
  PracticalQuiz,
  type Saved,
} from "./Interactions";
import { PresentationMode } from "./PresentationMode";

const storageKey = "by-press-handbook-v6";
const markUrl = `${import.meta.env.BASE_URL}assets/by-press-mark.png`;
const HOME_RETURN_URL = "https://kangjs.cc/?from=studio#portfolio";

const curriculumStages = [
  { label: "一、准备、器材与安全", indices: [0, 1, 2] },
  { label: "二、拍摄、光影、航拍与收音", indices: [3, 4, 5, 6, 7] },
  { label: "三、选片、包装规范与剪映 AU", indices: [8, 9, 10] },
  { label: "四、达芬奇、PR、OBS 直播与终检自测", indices: [11, 12, 13, 14] },
];

const empty: Saved = {
  read: [],
  checks: {},
  ratings: {},
  answers: {},
  submitted: false,
  last: 0,
};

function readSaved(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!raw || typeof raw !== "object") return empty;
    return {
      ...empty,
      ...raw,
      read: Array.isArray(raw.read)
        ? raw.read.filter(
            (v: unknown) => typeof v === "number" && v >= 0 && v < chapters.length,
          )
        : [],
      checks: raw.checks && typeof raw.checks === "object" ? raw.checks : {},
      ratings: raw.ratings && typeof raw.ratings === "object" ? raw.ratings : {},
      answers: raw.answers && typeof raw.answers === "object" ? raw.answers : {},
    };
  } catch {
    return empty;
  }
}

function getRoute(): number {
  const hash = location.hash;
  if (!hash.startsWith("#/chapter/")) return -1;
  const n = Number(hash.replace("#/chapter/", "").split("?")[0]);
  return Number.isInteger(n) && n >= 1 && n <= chapters.length ? n - 1 : -1;
}

function getInitialDark(): boolean {
  const attr = document.documentElement.dataset.mode;
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

const labLinks = [
  {
    chapter: 1,
    anchor: "lab-s5m2",
    title: "S5M2 M 档与滤镜",
    desc: "真机热点图解 · 曝光三角与滤镜对比",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M3 8.5a2 2 0 0 1 2-2h2.2l1.3-2h7l1.3 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
    ),
  },
  {
    chapter: 11,
    anchor: "lab-davinci",
    title: "达芬奇 CST 与示波器",
    desc: "5 节点调色树 · Waveform 与 Parade",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <circle cx="9" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><circle cx="12.5" cy="15.5" r="3" />
      </svg>
    ),
  },
  {
    chapter: 13,
    anchor: "lab-obs",
    title: "OBS 直播导播台",
    desc: "Clean HDMI · CBR 码率与音画对齐",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="2.5" />
        <path d="M7.8 16.2a6 6 0 0 1 0-8.4m8.4 0a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14m14 0a10 10 0 0 1 0 14" />
      </svg>
    ),
  },
  {
    chapter: 5,
    anchor: "lab-aerial",
    title: "DJI Fly 与穿越机",
    desc: "夜间避障失效提醒 · Avata 2 鸡腿控",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" />
        <circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="18" r="2.5" />
        <path d="M8.2 8.2L15.8 15.8M15.8 8.2L8.2 15.8" />
      </svg>
    ),
  },
  {
    chapter: 2,
    anchor: "lab-rig",
    title: "稳定器脚架与 Pocket",
    desc: "提壶锁扣防摔 · 快拆板与 Z 轴示意",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M12 4v8m-4 8l4-8 4 8M7 12h10" />
      </svg>
    ),
  },
  {
    chapter: 3,
    anchor: "lab-framing",
    title: "景别运镜与轴线",
    desc: "五景别取景器 · 起落幅与 180° 轴线",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M9 5v14M15 5v14M3 9.7h18M3 14.3h18" />
      </svg>
    ),
  },
  {
    chapter: 4,
    anchor: "lab-light",
    title: "三点布光与窗光",
    desc: "开关主辅轮廓光 · 避开顶灯与逆光",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
      </svg>
    ),
  },
  {
    chapter: 6,
    anchor: "lab-sandpit",
    title: "现场机位沙盘",
    desc: "揭牌 / 讲座 / 晚会 / 运动会站位",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M4 6h16v12H4z" />
        <circle cx="9" cy="13" r="1.5" /><circle cx="15" cy="11" r="1.5" />
      </svg>
    ),
  },
  {
    chapter: 9,
    anchor: "lab-pack",
    title: "校徽字体与共创",
    desc: "留边距对比 · 描边白底黑字禁忌",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M4 6h16M12 6v12M8 18h8" />
      </svg>
    ),
  },
  {
    chapter: 10,
    anchor: "lab-post",
    title: "多机位 AU 与对色",
    desc: "自动音频对齐 · 降噪波形与 iPhone 对色",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M4 7h10M4 12h16M4 17h12" />
        <circle cx="16" cy="7" r="2" /><circle cx="18" cy="17" r="2" />
      </svg>
    ),
  },
  {
    chapter: 12,
    anchor: "lab-pr",
    title: "PR 代理与快捷键",
    desc: "4K 掉帧对比 · 核心快捷键键盘",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 10h2m4 0h4M7 14h10" />
      </svg>
    ),
  },
];

export default function App() {
  const [saved, setSaved] = useState<Saved>(readSaved);
  const [route, setRoute] = useState<number>(getRoute);
  const [dark, setDark] = useState<boolean>(getInitialDark);
  const [glass, setGlass] = useState(0);
  const blurLayer = { opacity: route >= 0 ? 1 : glass, transition: "opacity .16s ease-out" };
  const [progress, setProgress] = useState(0);
  const [dialogMode, setDialogMode] = useState<"menu" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const [pptOpen, setPptOpen] = useState(false);
  const [pptChapter, setPptChapter] = useState(0);
  const [showAllLabs, setShowAllLabs] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const backHomeRef = useRef<HTMLAnchorElement>(null);
  const homeCueRef = useRef<HTMLButtonElement>(null);
  const leavingHomeRef = useRef(false);

  const resetVeil = useCallback(() => {
    veilRef.current?.classList.remove("is-active", "incoming", "outgoing");
    document.querySelector("main")?.classList.remove("is-veil-out");
  }, []);

  const setPullUI = useCallback((ratio: number) => {
    const r = Math.min(1, Math.max(0, ratio));
    const backHome = backHomeRef.current;
    if (backHome) {
      backHome.style.setProperty("--pull", r.toFixed(3));
      backHome.style.setProperty("--hint", r > 0.02 ? "1" : "0");
    }
    const homeCue = homeCueRef.current;
    if (homeCue && !leavingHomeRef.current) {
      homeCue.style.transform = r > 0.01 ? `translateY(${(-r * 8).toFixed(1)}px)` : "";
      homeCue.style.opacity = r > 0.01 ? String(Math.min(1, 0.78 + r * 0.22)) : "";
    }
    const mainEl = document.querySelector("main");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (mainEl && !reduced && !leavingHomeRef.current) {
      mainEl.style.transform = r > 0.01 ? `translateY(${(-r * 14).toFixed(1)}px)` : "";
    }
  }, []);

  const leaveToHome = useCallback(() => {
    if (leavingHomeRef.current) return;
    leavingHomeRef.current = true;
    const veil = veilRef.current;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (!veil || reduced || !veil.getAnimations) {
      resetVeil();
      location.assign(HOME_RETURN_URL);
      return;
    }
    veil.classList.remove("incoming", "outgoing");
    veil.classList.add("is-active", "outgoing");
    document.querySelector("main")?.classList.add("is-veil-out");
    const animation = veil.getAnimations().find((a) => (a as CSSAnimation).animationName === "veil-cover");
    const done = () => location.assign(HOME_RETURN_URL);
    if (animation) animation.finished.then(done, done);
    else done();
  }, [resetVeil]);

  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        leavingHomeRef.current = false;
        resetVeil();
        setPullUI(0);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [resetVeil, setPullUI]);

  useEffect(() => {
    const atBottom = () => {
      if (pptOpen || dialogMode !== null) return false;
      const doc = document.documentElement;
      const vh = window.visualViewport ? window.visualViewport.height : Math.max(window.innerHeight, doc.clientHeight);
      return doc.scrollHeight - (window.scrollY + vh) <= 28;
    };
    let pullSum = 0;
    let pullAt = 0;
    let settledAt = 0;
    let pullResetT = 0;
    let touchStartX: number | null = null;
    let touchStartY: number | null = null;
    let touchAtBottom = false;

    const onWheel = (e: WheelEvent) => {
      if (leavingHomeRef.current || pptOpen || dialogMode !== null || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const now = performance.now();
      if (!atBottom()) { pullSum = 0; settledAt = now; setPullUI(0); return; }
      if (e.deltaY <= 0) { pullSum = 0; setPullUI(0); return; }
      if (now - settledAt < 180) return;
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (now - pullAt > 260) pullSum = 0;
      pullAt = now;
      pullSum += delta;
      setPullUI(pullSum / 140);
      window.clearTimeout(pullResetT);
      pullResetT = window.setTimeout(() => { pullSum = 0; setPullUI(0); }, 420);
      if (pullSum >= 140) leaveToHome();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (leavingHomeRef.current || e.touches.length !== 1 || !atBottom()) {
        touchStartX = null;
        touchStartY = null;
        touchAtBottom = false;
        return;
      }
      touchAtBottom = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchAtBottom || touchStartX === null || touchStartY === null || e.touches.length !== 1 || leavingHomeRef.current) return;
      const dx = touchStartX - e.touches[0].clientX;
      const dy = touchStartY - e.touches[0].clientY;
      if (Math.abs(dx) > Math.abs(dy)) return;
      if (dy <= 0) { setPullUI(0); return; }
      if (dy > 6 && e.cancelable) e.preventDefault();
      const pullThreshold = Math.min(96, Math.max(64, window.innerHeight * 0.10));
      setPullUI(dy / pullThreshold);
      if (dy >= pullThreshold) {
        touchAtBottom = false;
        touchStartX = null;
        touchStartY = null;
        leaveToHome();
      }
    };

    const onTouchEnd = () => {
      if (!leavingHomeRef.current && touchAtBottom) setPullUI(0);
      touchStartX = null;
      touchStartY = null;
      touchAtBottom = false;
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(pullResetT);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [pptOpen, dialogMode, setPullUI, leaveToHome]);

  function update(patch: Partial<Saved>) {
    setSaved((prev) => ({ ...prev, ...patch }));
  }

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      // ignore private mode
    }
  }, [saved]);

  useEffect(() => {
    document.documentElement.dataset.mode = dark ? "dark" : "light";
    try {
      localStorage.setItem("byPressMode", dark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const t = Math.min(1, Math.max(0, (y - 16) / 96));
      setGlass(t * t * (3 - 2 * t));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [route]);

  useEffect(() => {
    const onHash = () => {
      setRoute(getRoute());
      setDialogMode(null);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (route >= 0) {
      document.title = `${chapters[route].shortTitle} · BY PRESS 视频培训手册`;
      setSaved((s) => (s.last === route ? s : { ...s, last: route }));
    } else {
      document.title = "BY PRESS · 记者团视频培训手册";
    }
  }, [route]);

  useEffect(() => {
    if (dialogMode === "search") {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [dialogMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (pptOpen) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDialogMode((v) => (v === "search" ? null : "search"));
      } else if (e.key === "Escape") {
        setDialogMode(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pptOpen]);

  const searchIndex = useMemo(
    () =>
      chapters.flatMap((c, ci) => [
        { chapter: ci, title: `${String(c.id).padStart(2, "0")} · ${c.shortTitle}`, snippet: c.intro, target: "" },
        ...c.sections.map((s, si) => ({
          chapter: ci,
          title: `${c.shortTitle} · ${s.title}`,
          snippet: [
            ...s.text,
            ...(s.items || []),
            ...(s.steps?.map((st) => `${st.step} ${st.detail}`) || []),
            s.incident ? `${s.incident.title} ${s.incident.body}` : "",
            s.table ? s.table.rows.flat().join(" ") : "",
          ].join(" "),
          target: `sec-${ci}-${si}`,
        })),
      ]),
    [],
  );

  const term = query.trim().toLowerCase();
  const searchResults = term
    ? searchIndex
        .filter((x) => (x.title + x.snippet).toLowerCase().includes(term))
        .slice(0, 14)
    : searchIndex.filter((x) => !x.target);

  function goHome() {
    location.hash = "";
    setRoute(-1);
    setDialogMode(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goChapter(index: number, anchor?: string) {
    location.hash = `/chapter/${index + 1}`;
    setRoute(index);
    setDialogMode(null);
    setQuery("");
    if (anchor) {
      window.setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
      }, 140);
    }
  }

  function openPpt(chapterNum?: number) {
    setPptChapter(chapterNum ?? (route >= 0 ? route + 1 : 0));
    setDialogMode(null);
    setPptOpen(true);
  }

  function toggleRead(index: number) {
    const has = saved.read.includes(index);
    update({
      read: has ? saved.read.filter((x) => x !== index) : [...saved.read, index],
    });
  }

  const chapter = route >= 0 ? chapters[route] : null;
  const readCount = saved.read.length;

  function renderTool(index: number) {
    switch (index) {
      case 0:
        return (
          <>
            <BriefingChatSim />
            <TaskBriefBuilder />
            <CheckList id="shoot" title="出门前 30 秒核对" items={shootChecks} saved={saved} update={update} />
          </>
        );
      case 1:
        return (
          <>
            <div id="lab-s5m2"><S5M2ManualGuide /></div>
            <div id="lab-camera"><CameraVisualLab /></div>
            <CameraFieldGuide />
          </>
        );
      case 2:
        return <div id="lab-rig"><RigSafetyDeck /></div>;
      case 3:
        return <div id="lab-framing"><FramingAndAxisLab /></div>;
      case 4:
        return <div id="lab-light"><LightingStudioLab /></div>;
      case 5:
        return <div id="lab-aerial"><AerialFpvLab /></div>;
      case 6:
        return (
          <>
            <div id="lab-sandpit"><StagePositionSandpit /></div>
            <ShotListPlanner saved={saved} update={update} />
          </>
        );
      case 7:
        return (
          <>
            <DjiMicHookupGuide />
            <AudioInterviewLab />
            <CheckList id="audio" title="采访开录前核对" items={audioChecks} saved={saved} update={update} />
          </>
        );
      case 8:
        return <ReviewDrill saved={saved} update={update} />;
      case 9:
        return <div id="lab-pack"><PackagingStyleLab /></div>;
      case 10:
        return (
          <>
            <div id="lab-post"><PostWorkflowLab /></div>
            <EditingVisualLab />
            <EditToolkit />
          </>
        );
      case 11:
        return <div id="lab-davinci"><DaVinciNodeLab /></div>;
      case 12:
        return <div id="lab-pr"><PremiereFlowLab /></div>;
      case 13:
        return <div id="lab-obs"><ObsLiveLab /></div>;
      default:
        return (
          <>
            <StorageHardwareCard />
            <PreFlightBugHunt />
            <FolderNamingTool />
            <ExportPresetCard />
            <CheckList id="delivery" title="发片前通看清单" items={deliveryChecks} saved={saved} update={update} />
            <PracticalQuiz saved={saved} update={update} onJumpChapter={(ci) => goChapter(ci)} />
          </>
        );
    }
  }

  return (
    <>
      {route >= 0 && (
        <div className="progress-line" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      )}

      <header className={`site-header${route >= 0 ? " is-solid" : ""}`}>
        <div className="nav-blur" aria-hidden="true" style={{ opacity: 1, visibility: "visible", background: "none", transition: "none" }}>
          <i style={{ ...blurLayer, background: "linear-gradient(color-mix(in srgb, var(--paper) 21%, transparent), color-mix(in srgb, var(--paper) 3%, transparent) 80%, transparent)" }} />
          <i style={blurLayer} />
        </div>
        <nav className="site-nav" aria-label="主导航">
          <button type="button" className="brand-link" onClick={goHome}>
            <img className="brand-mark" src={markUrl} alt="" />
            <span>BY PRESS</span>
          </button>

          <div className="nav-links">
            <button type="button" className={route === -1 ? "is-active" : ""} onClick={goHome}>首页</button>
            <button type="button" onClick={() => setDialogMode("menu")}>目录</button>
            <button type="button" className={route === chapters.length - 1 ? "is-active" : ""} onClick={() => goChapter(chapters.length - 1)}>自测</button>
          </div>

          <div className="nav-actions">
            <button type="button" className="icon-btn is-ppt" onClick={() => openPpt()} aria-label="PPT 教学模式" title="PPT 教学模式">
              <svg className="icon" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="12" rx="2" />
                <path d="M8 20h8M12 16v4M10 9.5l4.5 2.5-4.5 2.5V9.5Z" />
              </svg>
            </button>
            <button type="button" className="icon-btn" onClick={() => setDark((v) => !v)} aria-label="切换深浅模式" title={dark ? "切换到浅色模式" : "切换到深色模式"}>
              <svg className="icon" viewBox="0 0 24 24">
                {dark ? (
                  <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" /></>
                ) : (
                  <path d="M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z" />
                )}
              </svg>
            </button>
            <button type="button" className="icon-btn" onClick={() => setDialogMode("search")} aria-label="检索" title="检索 (⌘K)">
              <svg className="icon" viewBox="0 0 24 24"><path d="M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5" /></svg>
            </button>
            <button type="button" className="icon-btn" onClick={() => setDialogMode("menu")} aria-label="菜单" title="菜单">
              <svg className="icon" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
          </div>
        </nav>
      </header>

      {route === -1 && (
        <main>
          <section className="hero-stage">
            <SilkCanvas dark={dark} className="hero-silk" />
            <div className="hero-inner">
              <h1 className="hero-title"><em>BY PRESS</em> 培训手册</h1>
              <p className="hero-lead">
                从开机前到交片，把校园拍摄和后期里用得上的规矩，一条条写清楚。
              </p>
              <div className="hero-actions">
                <button type="button" className="btn-primary" onClick={() => goChapter(saved.last || 0)}>
                  {saved.last > 0 ? `继续第 ${String(saved.last + 1).padStart(2, "0")} 章` : "开始阅读"}
                </button>
                <button type="button" className="btn-secondary" onClick={() => openPpt(0)}>PPT 教学模式</button>
              </div>
            </div>
          </section>

          <div className="page-shell">
            <section className="home-section">
              <div className="section-head">
                <h2>课程大纲</h2>
                <small>Curriculum</small>
              </div>
              {readCount > 0 && (
                <p className="section-meta">已读 {readCount} / {chapters.length} 章</p>
              )}
              {curriculumStages.map((stage) => (
                <div key={stage.label} className="stage-group">
                  <div className="stage-label">{stage.label}</div>
                  <div className="pages-card">
                    {stage.indices.map((i) => {
                      const c = chapters[i];
                      return (
                        <button key={c.id} type="button" className="chapter-row" onClick={() => goChapter(i)}>
                          <span className="num">{String(c.id).padStart(2, "0")}</span>
                          <span className="body">
                            <span className="title">{c.shortTitle}</span>
                            <span className="sub">{c.duration}</span>
                          </span>
                          {saved.read.includes(i) && <span className="dot-done" title="已读" />}
                          <svg className="icon out" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6h12v12" /></svg>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>

            <section className="home-section">
              <div className="section-head">
                <h2>交互练习</h2>
                <small>Labs</small>
              </div>
              <div className="labs-grid">
                {(showAllLabs ? labLinks : labLinks.slice(0, 4)).map((lab) => (
                  <button key={lab.title} type="button" className="lab-tile" onClick={() => goChapter(lab.chapter, lab.anchor)}>
                    <span className="lab-tile-ico">{lab.icon}</span>
                    <span className="lab-tile-text">
                      <strong>{lab.title}</strong>
                      <span>{lab.desc}</span>
                    </span>
                    <svg className="icon out" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6h12v12" /></svg>
                  </button>
                ))}
              </div>
              <div className="labs-more-row">
                <button
                  type="button"
                  className="labs-more-btn"
                  onClick={() => setShowAllLabs((v) => !v)}
                >
                  {showAllLabs ? "收起部分练习" : `展开全部 ${labLinks.length} 组交互练习`}
                </button>
              </div>
            </section>

            <section className="home-section">
              <div className="section-head">
                <h2>课堂演示</h2>
                <small>Presentation</small>
              </div>
              <button type="button" className="ppt-banner" onClick={() => openPpt(0)}>
                <div>
                  <strong>全屏 PPT 教学模式</strong>
                  <p>
                    开会投屏时直接放映，键盘翻页，按 G 看总览，按 T 切深浅，演示也能在页内点开。
                  </p>
                </div>
                <span className="ppt-pill">
                  <svg className="icon" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                    <polygon points="8 6 19 12 8 18 8 6" fill="currentColor" stroke="none" />
                  </svg>
                  开始放映
                </span>
              </button>
            </section>
          </div>
        </main>
      )}

      {chapter && (
        <main className="chapter-wrap">
          <div className="chapter-crumb">
            <button type="button" className="back-link" onClick={goHome}>
              <svg className="icon" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}><path d="M15 6l-6 6 6 6" /></svg>
              返回目录
            </button>
            <div className="btn-group">
              <button type="button" className="btn-ghost" onClick={() => openPpt(chapter.id)}>本节 PPT</button>
              <button type="button" className="btn-ghost" onClick={() => window.print()}>打印</button>
            </div>
          </div>

          <article className="chapter-read">
            <div className="chapter-head-num">CHAPTER {String(chapter.id).padStart(2, "0")} · {chapter.duration}</div>
            <h1 className="chapter-title">{chapter.title}</h1>
            <p className="chapter-headline">{chapter.headline}</p>
            <p className="chapter-intro">{chapter.intro}</p>

            <div className="key-points">
              <span className="key-points-label">这一章先记住这三句</span>
              <ul>{chapter.key.map((k) => <li key={k}>{k}</li>)}</ul>
            </div>

            <div className="chapter-sections">
              {chapter.sections.map((s, si) => (
                <section key={s.title} id={`sec-${route}-${si}`} className="doc-section">
                  <h2>{s.title}</h2>
                  {s.text.map((p) => <p key={p}>{p}</p>)}
                  {s.image && (
                    <figure className={`doc-figure${s.image.src.includes("assets/gear/") ? " is-gear" : ""}`}>
                      <img src={`${import.meta.env.BASE_URL}${s.image.src}`} alt={s.image.caption} loading="lazy" />
                      <figcaption>{s.image.caption}</figcaption>
                    </figure>
                  )}
                  {s.incident && (
                    <div className="callout-incident">
                      <span className="incident-tag">亲历踩坑 · 现场红线</span>
                      <strong>{s.incident.title}</strong>
                      <p>{s.incident.body}</p>
                    </div>
                  )}
                  {s.steps && (
                    <ol className="sop-steps">
                      {s.steps.map((st) => (
                        <li key={st.step}>
                          <div>
                            <span className="sop-step-title">{st.step}</span>
                            <span className="sop-step-detail">{st.detail}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                  {s.table && (
                    <div className="doc-table-wrap">
                      <table className="doc-table">
                        <thead>
                          <tr>{s.table.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                        </thead>
                        <tbody>
                          {s.table.rows.map((row, ri) => (
                            <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {s.items && <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>}
                  {s.tip && <div className="callout-tip">{s.tip}</div>}
                  {s.avoid && <div className="callout-avoid"><strong>注意：</strong>{s.avoid}</div>}
                </section>
              ))}
            </div>
          </article>

          <div className="chapter-tools">{renderTool(route)}</div>

          <div className="chapter-pager">
            <button type="button" className="pager-btn" onClick={() => (route > 0 ? goChapter(route - 1) : goHome())}>
              {route > 0 ? `← ${chapters[route - 1].shortTitle}` : "← 回到首页"}
            </button>
            <button type="button" className={`pager-btn${saved.read.includes(route) ? " is-done" : ""}`} onClick={() => toggleRead(route)}>
              {saved.read.includes(route) ? "已读 ✓" : "标记这一章已读"}
            </button>
            {route < chapters.length - 1 ? (
              <button type="button" className="pager-btn" onClick={() => goChapter(route + 1)}>
                {chapters[route + 1].shortTitle} →
              </button>
            ) : (
              <button type="button" className="pager-btn" onClick={goHome}>回首页总览 →</button>
            )}
          </div>
        </main>
      )}

      <div id="page-veil" ref={veilRef} aria-hidden="true" />
      <footer className="site-footer">
        <span>BY PRESS · 视频制作培训手册</span>
        <div className="right">
          <button type="button" onClick={() => openPpt(0)}>PPT 模式</button>
          <button type="button" onClick={() => goChapter(chapters.length - 1)}>自测</button>
          <a
            id="back-home"
            ref={backHomeRef}
            href="https://kangjs.cc/#portfolio"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              leaveToHome();
            }}
          >
            主站
          </a>
        </div>
      </footer>
      <button type="button" className="home-cue" id="home-cue" ref={homeCueRef} onClick={leaveToHome} aria-label="继续上滑回到首页">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m3.5 10 4.5-4.5L12.5 10" />
        </svg>
        <span>继续上滑回到首页</span>
      </button>

      {dialogMode && (
        <div className="veil-dialog" role="dialog" aria-modal="true" aria-label={dialogMode === "menu" ? "课程导航" : "检索"}>
          <div className="veil-panel">
            <div className="veil-top">
              <button type="button" className="icon-btn" onClick={() => setDialogMode(null)} aria-label="关闭">
                <svg className="icon" viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5" /></svg>
              </button>
            </div>

            {dialogMode === "menu" ? (
              <div className="veil-links">
                <button type="button" onClick={goHome}>
                  <span className="left"><span className="idx">00</span>首页</span>
                  <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </button>
                {chapters.map((c, i) => (
                  <button key={c.id} type="button" onClick={() => goChapter(i)}>
                    <span className="left"><span className="idx">{String(c.id).padStart(2, "0")}</span>{c.shortTitle}</span>
                    <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                  </button>
                ))}
                <button type="button" onClick={() => openPpt(0)}>
                  <span className="left"><span className="idx">PPT</span>全屏教学演示</span>
                  <svg className="icon" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </button>
              </div>
            ) : (
              <div className="veil-search">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="检索章节、S5M2、航拍、达芬奇、PR、OBS、AU…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchResults[0]) {
                      goChapter(searchResults[0].chapter, searchResults[0].target || undefined);
                    }
                  }}
                />
                <div className="veil-results">
                  {searchResults.length ? (
                    searchResults.map((r, i) => (
                      <button key={`${r.title}-${i}`} type="button" onClick={() => goChapter(r.chapter, r.target || undefined)}>
                        <span>{r.title}</span>
                        <small>第 {r.chapter + 1} 章</small>
                      </button>
                    ))
                  ) : (
                    <p className="veil-empty">没有找到相关内容</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {pptOpen && (
        <PresentationMode initialChapter={pptChapter} defaultDark={true} onClose={() => setPptOpen(false)} />
      )}
    </>
  );
}
