import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { chapters, shootChecks, deliveryChecks } from "./content";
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

const storageKey = "by-press-handbook-v2";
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
        ? raw.read.filter((v: unknown) => typeof v === "number" && v >= 0 && v < 8)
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

export default function App() {
  const [saved, setSaved] = useState<Saved>(readSaved);
  const [route, setRoute] = useState<number>(getRoute);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const barScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  function update(patch: Partial<Saved>) {
    setSaved((prev) => ({ ...prev, ...patch }));
  }

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      // ignore private-mode storage restrictions
    }
  }, [saved]);

  useEffect(() => {
    const onHash = () => {
      setRoute(getRoute());
      setSearchOpen(false);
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
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchIndex = useMemo(
    () =>
      chapters.flatMap((c, ci) => [
        { chapter: ci, title: c.title, snippet: c.intro, target: "" },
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
    ? searchIndex.filter((x) => (x.title + x.snippet).toLowerCase().includes(term)).slice(0, 14)
    : searchIndex.filter((x) => !x.target);

  function goChapter(index: number, anchor?: string) {
    location.hash = `/chapter/${index + 1}`;
    setSearchOpen(false);
    setQuery("");
    if (anchor) {
      window.setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }, 120);
    }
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
    if (index === 1) return <CameraFieldGuide />;
    if (index === 2) return <ShotListPlanner saved={saved} update={update} />;
    if (index === 3) return <ReviewDrill saved={saved} update={update} />;
    if (index === 4) return <EditToolkit />;
    if (index === 5) return <FolderNamingTool />;
    if (index === 6) {
      return (
        <>
          <ExportPresetCard />
          <CheckList
            id="delivery"
            title="发片前最后一分钟自查"
            items={deliveryChecks}
            saved={saved}
            update={update}
          />
        </>
      );
    }
    return <PracticalQuiz saved={saved} update={update} onJumpChapter={goChapter} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <span className="brand-symbol" aria-hidden="true">
              <img src={`${import.meta.env.BASE_URL}assets/by-press-logo.jpeg`} alt="" />
            </span>
            <span className="brand-text">
              <strong>BY PRESS</strong>
              <small>视频培训手册</small>
            </span>
          </a>

          <div className="topbar-actions">
            {route >= 0 && (
              <a className="top-link" href="#/">
                目录
              </a>
            )}
            <button
              type="button"
              className="top-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="搜索手册"
            >
              搜索 <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className="top-btn hide-sm"
              onClick={() => window.print()}
            >
              打印
            </button>
          </div>
        </div>
        {!reduced && <motion.div className="progress-bar" style={{ scaleX: barScale }} />}
      </header>

      {!chapter ? (
        <main className="home-main">
          <section className="hero">
            <span className="eyebrow">北海艺术设计学院记者团 · 内部讲义</span>
            <h1>拍得清、剪得出、交得稳。</h1>
            <p className="hero-lead">
              写给刚进视频组的新同学：不背晦涩理论，也不讲虚头巴脑的口号。从接活问清五件事、现场调参数，到导片前最后检查一遍，八章照着做就行。
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => goChapter(saved.read.length && saved.last >= 0 ? saved.last : 0)}
              >
                {readCount > 0 ? `继续看第 ${saved.last + 1} 章` : "从第 1 章开始"}
              </button>
              <button type="button" className="btn-ghost" onClick={() => goChapter(1)}>
                参数速查表
              </button>
              <button type="button" className="btn-ghost" onClick={() => goChapter(5)}>
                目录命名工具
              </button>
            </div>
          </section>

          <section className="toc-index" aria-label="课程目录">
            <div className="index-head">
              <h2>全部八章</h2>
              <span className="muted">
                已读 {readCount} / {chapters.length}
              </span>
            </div>
            <ol className="chapter-grid">
              {chapters.map((c, i) => {
                const isDone = saved.read.includes(i);
                return (
                  <li key={c.id}>
                    <a className="chapter-card" href={`#/chapter/${i + 1}`}>
                      <div className="chapter-card-top">
                        <span className="chapter-num">0{c.id}</span>
                        <span className="chapter-meta">
                          {isDone ? "已读 · " : ""}
                          {c.duration}
                        </span>
                      </div>
                      <h3>{c.title}</h3>
                      <p>{c.headline}</p>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          <footer className="site-footer">
            <span>北海艺术设计学院记者团 · BY PRESS</span>
            <a href="https://kangjs.cc/" target="_blank" rel="noopener noreferrer">
              返回裕野主页 ↗
            </a>
          </footer>
        </main>
      ) : (
        <main className="doc-layout">
          <aside className="sidebar" aria-label="章节导航">
            <div className="sidebar-block">
              <span className="sidebar-title">全部章节</span>
              <nav className="sidebar-nav">
                {chapters.map((c, i) => (
                  <a
                    key={c.id}
                    href={`#/chapter/${i + 1}`}
                    className={i === route ? "is-active" : ""}
                  >
                    <span className="s-num">0{c.id}</span>
                    <span>{c.shortTitle}</span>
                    {saved.read.includes(i) && <span className="s-dot" aria-label="已读" />}
                  </a>
                ))}
              </nav>
            </div>
            <div className="sidebar-block">
              <span className="sidebar-title">本章小节</span>
              <nav className="sidebar-toc">
                {chapter.sections.map((s, si) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(`sec-${route}-${si}`)
                        ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
                    }
                  >
                    {s.title}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <div className="mobile-switcher">
            <label htmlFor="ch-select">切换章节</label>
            <select
              id="ch-select"
              value={route}
              onChange={(e) => goChapter(Number(e.target.value))}
            >
              {chapters.map((c, i) => (
                <option key={c.id} value={i}>
                  0{c.id} · {c.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <article className="doc-article">
            <header className="doc-head">
              <div className="doc-meta">
                <span>第 {chapter.id} 章 / 共 8 章</span>
                <span>阅读约 {chapter.duration}</span>
              </div>
              <h1>{chapter.title}</h1>
              <p className="doc-lead">{chapter.intro}</p>
              <div className="key-box">
                <span className="eyebrow">记住这三条</span>
                <ul>
                  {chapter.key.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </div>
            </header>

            {chapter.sections.map((sec, si) => (
              <section key={sec.title} id={`sec-${route}-${si}`} className="doc-section">
                <h2>{sec.title}</h2>
                {sec.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {sec.items && (
                  <ul className="doc-list">
                    {sec.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {sec.tip && (
                  <p className="callout is-tip">
                    <strong>现场提醒：</strong>
                    {sec.tip}
                  </p>
                )}
                {sec.avoid && (
                  <p className="callout is-avoid">
                    <strong>别这么干：</strong>
                    {sec.avoid}
                  </p>
                )}
              </section>
            ))}

            <div className="tools-wrap">{renderTool(route)}</div>

            <div className="doc-footer">
              <button
                type="button"
                className={saved.read.includes(route) ? "btn-ghost is-done" : "btn-primary"}
                onClick={() => toggleRead(route)}
              >
                {saved.read.includes(route) ? "已标为已读 ✓" : "看完了，标为已读"}
              </button>
              <div className="pager">
                {route > 0 ? (
                  <button type="button" className="btn-ghost" onClick={() => goChapter(route - 1)}>
                    ← {chapters[route - 1].shortTitle}
                  </button>
                ) : (
                  <a className="btn-ghost" href="#/">
                    ← 返回目录
                  </a>
                )}
                {route < chapters.length - 1 ? (
                  <button type="button" className="btn-ghost" onClick={() => goChapter(route + 1)}>
                    {chapters[route + 1].shortTitle} →
                  </button>
                ) : (
                  <a className="btn-ghost" href="#/">
                    回到首页目录
                  </a>
                )}
              </div>
            </div>
          </article>
        </main>
      )}

      {searchOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="搜索手册"
          onClick={() => setSearchOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <input
                autoFocus
                placeholder="搜关键词：频闪、白平衡、S5M2、命名、安全区..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="button" className="btn-ghost" onClick={() => setSearchOpen(false)}>
                关闭
              </button>
            </div>
            <div className="modal-results">
              {searchResults.length ? (
                searchResults.map((r, i) => (
                  <button
                    key={`${r.chapter}-${r.target}-${i}`}
                    type="button"
                    className="result-row"
                    onClick={() => goChapter(r.chapter, r.target || undefined)}
                  >
                    <strong>{r.title}</strong>
                    <small>{r.snippet.slice(0, 64)}...</small>
                  </button>
                ))
              ) : (
                <p className="empty-msg">没搜到相关内容，换个短词试试。</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
