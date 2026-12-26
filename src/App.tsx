import { useEffect, useMemo, useRef, useState } from "react";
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

const storageKey = "by-press-handbook-v4";
const markUrl = `${import.meta.env.BASE_URL}assets/by-press-mark.png`;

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
    anchor: "lab-camera",
    title: "曝光三角与 Log 卷帘",
    desc: "试调光圈快门 ISO · 50Hz 频闪对比",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M3 8.5a2 2 0 0 1 2-2h2.2l1.3-2h7l1.3 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
    ),
  },
  {
    chapter: 2,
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
    chapter: 3,
    anchor: "lab-light",
    title: "三点布光与窗光",
    desc: "开关主辅轮廓光 · 避开顶灯和逆光",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
      </svg>
    ),
  },
  {
    chapter: 4,
    anchor: "lab-sandpit",
    title: "现场机位沙盘",
    desc: "揭牌 / 讲座 / 晚会双机位摆放练习",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M4 6h16v12H4z" />
        <circle cx="9" cy="13" r="1.5" />
        <circle cx="15" cy="11" r="1.5" />
      </svg>
    ),
  },
  {
    chapter: 5,
    anchor: "lab-audio",
    title: "监听电平与选麦",
    desc: "-12 dB 电平参考 · 不同现场选麦",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
      </svg>
    ),
  },
  {
    chapter: 7,
    anchor: "lab-edit",
    title: "J-Cut 与结构排片",
    desc: "声音先行演练 · 9:16 安全区对比",
    icon: (
      <svg className="icon" viewBox="0 0 24 24">
        <path d="M4 7h10M4 12h16M4 17h12" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="18" cy="17" r="2" />
      </svg>
    ),
  },
];

export default function App() {
  const [saved, setSaved] = useState<Saved>(readSaved);
  const [route, setRoute] = useState<number>(getRoute);
  const [dark, setDark] = useState<boolean>(getInitialDark);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dialogMode, setDialogMode] = useState<"menu" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const [pptOpen, setPptOpen] = useState(false);
  const [pptChapter, setPptChapter] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
      setScrolled(y > 28);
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
          snippet: [...s.text, ...(s.items || [])].join(" "),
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
    if (index === 0) {
      return (
        <>
          <BriefingChatSim />
          <TaskBriefBuilder />
          <CheckList
            id="shoot"
            title="出门前 30 秒核对"
            items={shootChecks}
            saved={saved}
            update={update}
          />
        </>
      );
    }
    if (index === 1) {
      return (
        <>
          <div id="lab-camera">
            <CameraVisualLab />
          </div>
          <CameraFieldGuide />
        </>
      );
    }
    if (index === 2) {
      return (
        <div id="lab-framing">
          <FramingAndAxisLab />
        </div>
      );
    }
    if (index === 3) {
      return (
        <div id="lab-light">
          <LightingStudioLab />
        </div>
      );
    }
    if (index === 4) {
      return (
        <>
          <div id="lab-sandpit">
            <StagePositionSandpit />
          </div>
          <ShotListPlanner saved={saved} update={update} />
        </>
      );
    }
    if (index === 5) {
      return (
        <>
          <div id="lab-audio">
            <AudioInterviewLab />
          </div>
          <CheckList
            id="audio"
            title="采访开录前核对"
            items={audioChecks}
            saved={saved}
            update={update}
          />
        </>
      );
    }
    if (index === 6) {
      return <ReviewDrill saved={saved} update={update} />;
    }
    if (index === 7) {
      return (
        <>
          <div id="lab-edit">
            <EditingVisualLab />
          </div>
          <EditToolkit />
        </>
      );
    }
    if (index === 8) {
      return (
        <>
          <PreFlightBugHunt />
          <FolderNamingTool />
          <ExportPresetCard />
          <CheckList
            id="delivery"
            title="发片前通看清单"
            items={deliveryChecks}
            saved={saved}
            update={update}
          />
        </>
      );
    }
    return (
      <PracticalQuiz
        saved={saved}
        update={update}
        onJumpChapter={(ci) => goChapter(ci)}
      />
    );
  }

  return (
    <>
      {route >= 0 && (
        <div
          className="progress-line"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
      )}

      <header
        className={`site-header${scrolled ? " is-scrolled" : ""}${route >= 0 ? " is-solid" : ""}`}
      >
        <div className="nav-blur" aria-hidden="true">
          <i />
          <i />
        </div>
        <nav className="site-nav" aria-label="主导航">
          <button type="button" className="brand-link" onClick={goHome}>
            <img className="brand-mark" src={markUrl} alt="" />
            <span>BY PRESS</span>
          </button>

          <div className="nav-links">
            <button type="button" className={route === -1 ? "is-active" : ""} onClick={goHome}>
              首页
            </button>
            <button type="button" onClick={() => setDialogMode("menu")}>
              目录
            </button>
            <button type="button" className={route === 9 ? "is-active" : ""} onClick={() => goChapter(9)}>
              自测
            </button>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn is-ppt"
              onClick={() => openPpt()}
              aria-label="PPT 教学模式"
              title="PPT 教学模式"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="12" rx="2" />
                <path d="M8 20h8M12 16v4M10 9.5l4.5 2.5-4.5 2.5V9.5Z" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDark((v) => !v)}
              aria-label="切换深浅模式"
              title={dark ? "切换到浅色模式" : "切换到深色模式"}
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
              className="icon-btn"
              onClick={() => setDialogMode("search")}
              aria-label="检索"
              title="检索 (⌘K)"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDialogMode("menu")}
              aria-label="菜单"
              title="菜单"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {route === -1 && (
        <main>
          <section className="hero-stage">
            <SilkCanvas dark={dark} className="hero-silk" />
            <div className="hero-inner">
              <p className="hero-kicker">北海艺术设计学院记者团 · 视频制作培训</p>
              <h1 className="hero-title">
                <em>BY PRESS</em> 培训手册
              </h1>
              <p className="hero-lead">
                写给新队员的十节实操课，从接任务、开机拍、布光收音到剪辑交片，拿去现场就能照着用。
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => goChapter(saved.last || 0)}
                >
                  {saved.last > 0
                    ? `继续第 ${String(saved.last + 1).padStart(2, "0")} 章`
                    : "开始阅读"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => openPpt(0)}
                >
                  PPT 教学模式
                </button>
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
                <p className="section-meta">
                  已读 {readCount} / {chapters.length} 章
                </p>
              )}
              <div className="pages-card">
                {chapters.map((c, i) => (
                  <button key={c.id} type="button" className="chapter-row" onClick={() => goChapter(i)}>
                    <span className="num">{String(c.id).padStart(2, "0")}</span>
                    <span className="body">
                      <span className="title">{c.shortTitle}</span>
                      <span className="sub">{c.duration}</span>
                    </span>
                    {saved.read.includes(i) && <span className="dot-done" title="已读" />}
                    <svg className="icon out" viewBox="0 0 24 24">
                      <path d="M6 18L18 6M6 6h12v12" />
                    </svg>
                  </button>
                ))}
              </div>
            </section>

            <section className="home-section">
              <div className="section-head">
                <h2>交互练习</h2>
                <small>Labs</small>
              </div>
              <div className="labs-grid">
                {labLinks.map((lab) => (
                  <button
                    key={lab.title}
                    type="button"
                    className="lab-tile"
                    onClick={() => goChapter(lab.chapter, lab.anchor)}
                  >
                    <span className="lab-tile-ico">{lab.icon}</span>
                    <span className="lab-tile-text">
                      <strong>{lab.title}</strong>
                      <span>{lab.desc}</span>
                    </span>
                    <svg className="icon out" viewBox="0 0 24 24">
                      <path d="M6 18L18 6M6 6h12v12" />
                    </svg>
                  </button>
                ))}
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
                    方便线下开会投屏。支持键盘翻页、总览网格（G）、深浅切换（T），可以在幻灯片里直接点开频闪、布光和时间轴演示。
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
              <svg className="icon" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                <path d="M15 6l-6 6 6 6" />
              </svg>
              返回目录
            </button>
            <div className="btn-group">
              <button type="button" className="btn-ghost" onClick={() => openPpt(chapter.id)}>
                本节 PPT
              </button>
              <button type="button" className="btn-ghost" onClick={() => window.print()}>
                打印
              </button>
            </div>
          </div>

          <article className="chapter-read">
            <div className="chapter-head-num">
              CHAPTER {String(chapter.id).padStart(2, "0")} · {chapter.duration}
            </div>
            <h1 className="chapter-title">{chapter.title}</h1>
            <p className="chapter-headline">{chapter.headline}</p>
            <p className="chapter-intro">{chapter.intro}</p>

            <div className="key-points">
              <span className="key-points-label">这一章先记住这三句</span>
              <ul>
                {chapter.key.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>

            <div className="chapter-sections">
              {chapter.sections.map((s, si) => (
                <section key={s.title} id={`sec-${route}-${si}`} className="doc-section">
                  <h2>{s.title}</h2>
                  {s.text.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {s.items && (
                    <ul>
                      {s.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  )}
                  {s.tip && <div className="callout-tip">{s.tip}</div>}
                  {s.avoid && (
                    <div className="callout-avoid">
                      <strong>注意：</strong>
                      {s.avoid}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </article>

          <div className="chapter-tools">{renderTool(route)}</div>

          <div className="chapter-pager">
            <button
              type="button"
              className="pager-btn"
              onClick={() => (route > 0 ? goChapter(route - 1) : goHome())}
            >
              {route > 0 ? `← ${chapters[route - 1].shortTitle}` : "← 回到首页"}
            </button>

            <button
              type="button"
              className={`pager-btn${saved.read.includes(route) ? " is-done" : ""}`}
              onClick={() => toggleRead(route)}
            >
              {saved.read.includes(route) ? "已读 ✓" : "标记这一章已读"}
            </button>

            {route < chapters.length - 1 ? (
              <button type="button" className="pager-btn" onClick={() => goChapter(route + 1)}>
                {chapters[route + 1].shortTitle} →
              </button>
            ) : (
              <button type="button" className="pager-btn" onClick={goHome}>
                回首页总览 →
              </button>
            )}
          </div>
        </main>
      )}

      <footer className="site-footer">
        <span>BY PRESS · 北海艺术设计学院记者团</span>
        <div className="right">
          <button type="button" onClick={() => openPpt(0)}>PPT 模式</button>
          <button type="button" onClick={() => goChapter(9)}>自测</button>
          <a href="https://kangjs.cc/" target="_blank" rel="noopener noreferrer">主站</a>
        </div>
      </footer>

      {dialogMode && (
        <div className="veil-dialog" role="dialog" aria-modal="true" aria-label={dialogMode === "menu" ? "课程导航" : "检索"}>
          <div className="veil-panel">
            <div className="veil-top">
              <button type="button" className="icon-btn" onClick={() => setDialogMode(null)} aria-label="关闭">
                <svg className="icon" viewBox="0 0 24 24">
                  <path d="M5 5l14 14M5 19L19 5" />
                </svg>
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
                    <span className="left">
                      <span className="idx">{String(c.id).padStart(2, "0")}</span>
                      {c.shortTitle}
                    </span>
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
                  placeholder="检索章节、参数、布光、收音、剪映…"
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
                      <button
                        key={`${r.title}-${i}`}
                        type="button"
                        onClick={() => goChapter(r.chapter, r.target || undefined)}
                      >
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
        <PresentationMode
          initialChapter={pptChapter}
          defaultDark={true}
          onClose={() => setPptOpen(false)}
        />
      )}
    </>
  );
}
