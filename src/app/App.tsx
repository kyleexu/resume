import React, { useCallback, useEffect, useRef, useState } from "react";
import { Printer, Save } from "lucide-react";
import defaultData from "../data/resume_v0.json";

type ResumeData = typeof defaultData;

const DEFAULT_LEFT = "resume_v0.json";
const DEFAULT_RIGHT = "resume_v3.json";

function Editable({
  as: Tag = "span",
  className = "",
  value,
  onChange,
}: {
  as?: "span" | "h1" | "h3" | "p";
  className?: string;
  value: string;
  onChange?: (val: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      onBlur={() => {
        if (ref.current && onChange) {
          onChange(ref.current.innerText);
        }
      }}
      className={`outline-none focus:bg-amber-50/70 focus:ring-1 focus:ring-accent/40 rounded-sm transition-colors cursor-text ${className}`}
    >
      {value}
    </Tag>
  );
}

function TechTag({ value, onChange }: { value: string; onChange?: (val: string) => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={() => {
        if (ref.current && onChange) {
          onChange(ref.current.innerText);
        }
      }}
      className="inline-block font-mono text-[10px] tracking-wide px-1.5 py-0.5 bg-secondary text-muted-foreground rounded-sm mr-1 mb-1 leading-tight outline-none focus:bg-amber-50/70 focus:ring-1 focus:ring-accent/40 transition-colors cursor-text"
    >
      {value}
    </span>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3 mt-3.5 mb-2">
      <h2 className="font-serif text-[13px] tracking-[0.18em] uppercase text-accent font-semibold whitespace-nowrap">
        {children}
      </h2>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

function ResumeDocument({
  data,
  setData,
}: {
  data: ResumeData;
  setData: React.Dispatch<React.SetStateAction<ResumeData>>;
}) {
  const update = (path: string[], value: string) => {
    setData((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      let obj: any = next;
      for (let i = 0; i < path.length - 1; i++) {
        obj = obj[path[i]];
      }
      obj[path[path.length - 1]] = value;
      return next;
    });
  };

  return (
    <div
      className="resume-page bg-card w-full max-w-[794px] shadow-xl px-10 pb-6"
      style={{ fontFamily: "'Inter', 'Noto Sans SC', sans-serif" }}
    >
      <div className="pb-1.5 mb-0">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Editable
              as="h1"
              className="text-[28px] font-serif font-bold tracking-tight text-foreground block leading-none"
              value={data.name}
              onChange={(v) => update(["name"], v)}
            />
            <Editable
              as="p"
              className="text-sm text-muted-foreground mt-1 block"
              value={data.title}
              onChange={(v) => update(["title"], v)}
            />
          </div>
          <div className="flex flex-col items-end gap-0.5 text-xs text-muted-foreground font-mono">
            <Editable value={data.email} onChange={(v) => update(["email"], v)} />
            <Editable value={data.phone} onChange={(v) => update(["phone"], v)} />
          </div>
        </div>
      </div>

      <SectionTitle>教育经历</SectionTitle>
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <Editable as="span" className="font-semibold text-sm text-foreground" value={data.education.school} onChange={(v) => update(["education", "school"], v)} />
          <span className="text-muted-foreground text-xs">｜</span>
          <Editable as="span" className="text-xs text-muted-foreground" value={data.education.major} onChange={(v) => update(["education", "major"], v)} />
        </div>
        <Editable as="span" className="text-xs text-muted-foreground font-mono" value={data.education.period} onChange={(v) => update(["education", "period"], v)} />
      </div>

      <SectionTitle>工作经历</SectionTitle>
      <div className="grid grid-cols-4 gap-y-1.5 items-baseline">
        {data.jobs.map((j, i) => (
          <React.Fragment key={i}>
            <Editable as="span" className="font-semibold text-sm text-foreground text-left" value={j.company} onChange={(v) => update(["jobs", String(i), "company"], v)} />
            <Editable as="span" className="text-xs text-foreground text-left" value={j.dept} onChange={(v) => update(["jobs", String(i), "dept"], v)} />
            <Editable as="span" className="text-xs text-foreground text-left" value={j.role} onChange={(v) => update(["jobs", String(i), "role"], v)} />
            <Editable as="span" className="text-xs text-muted-foreground font-mono text-right" value={j.period} onChange={(v) => update(["jobs", String(i), "period"], v)} />
          </React.Fragment>
        ))}
      </div>

      <SectionTitle>项目经历</SectionTitle>
      <div className="divide-y divide-dashed divide-border">
        {data.projects.map((proj, pi) => (
          <div key={pi} className={pi === 0 ? "pb-3" : pi === data.projects.length - 1 ? "pt-3" : "py-3"}>
            <div className="flex items-baseline justify-between mb-1">
              <div className="flex items-baseline gap-2 flex-wrap">
                <Editable as="h3" className="font-semibold text-sm text-foreground" value={proj.name} onChange={(v) => update(["projects", String(pi), "name"], v)} />
                <span className="text-accent text-xs font-mono">{proj.company}</span>
                {proj.tags.map((t, ti) => (
                  <TechTag
                    key={ti}
                    value={t}
                    onChange={(v) => {
                      setData((prev) => {
                        const next = JSON.parse(JSON.stringify(prev));
                        next.projects[pi].tags[ti] = v;
                        return next;
                      });
                    }}
                  />
                ))}
              </div>
              <Editable as="span" className="text-xs text-muted-foreground font-mono" value={proj.period} onChange={(v) => update(["projects", String(pi), "period"], v)} />
            </div>
            <Editable as="p" className="text-xs text-muted-foreground mb-1 leading-relaxed block" value={proj.description} onChange={(v) => update(["projects", String(pi), "description"], v)} />
            <ul className="space-y-0.5 text-xs">
              {proj.items.map(([k, v], ii) => (
                <li key={ii} className="flex gap-2 leading-relaxed">
                  <span className="text-accent shrink-0 mt-0.5">▪</span>
                  <span className="text-foreground">
                    <Editable
                      as="span"
                      className="font-semibold"
                      value={k + "："}
                      onChange={(val) => {
                        setData((prev) => {
                          const next = JSON.parse(JSON.stringify(prev));
                          next.projects[pi].items[ii][0] = val.replace(/：$/, "");
                          return next;
                        });
                      }}
                    />
                    <Editable
                      as="span"
                      value={v}
                      onChange={(val) => {
                        setData((prev) => {
                          const next = JSON.parse(JSON.stringify(prev));
                          next.projects[pi].items[ii][1] = val;
                          return next;
                        });
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <SectionTitle>专业技能</SectionTitle>
      <div className="space-y-1.5 text-xs">
        {data.skills.map(([title, desc], si) => (
          <div key={si} className="flex gap-0 items-start">
            <Editable
              as="span"
              className="font-semibold text-foreground w-28 shrink-0 pt-0.5"
              value={title + "："}
              onChange={(val) => {
                setData((prev) => {
                  const next = JSON.parse(JSON.stringify(prev));
                  next.skills[si][0] = val.replace(/：$/, "");
                  return next;
                });
              }}
            />
            <div className="flex-1">
              <Editable
                as="span"
                className="text-foreground leading-relaxed"
                value={desc}
                onChange={(val) => {
                  setData((prev) => {
                    const next = JSON.parse(JSON.stringify(prev));
                    next.skills[si][1] = val;
                    return next;
                  });
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResumePane({
  side,
  files,
  initialFile,
  printActive,
  onPrint,
  onFocusPane,
}: {
  side: "left" | "right";
  files: string[];
  initialFile: string;
  printActive: boolean;
  onPrint: () => void;
  onFocusPane: () => void;
}) {
  const [data, setData] = useState<ResumeData>(defaultData);
  const [activeFile, setActiveFile] = useState(initialFile);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const dataRef = useRef(data);
  dataRef.current = data;
  const activeFileRef = useRef(activeFile);
  activeFileRef.current = activeFile;

  const loadFile = useCallback(async (name: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/resume?name=${encodeURIComponent(name)}`);
      const result = await res.json();
      if (!res.ok) {
        alert(`[${name}] 加载失败: ` + (result.error || res.statusText));
        return;
      }
      setData(result.data as ResumeData);
      setActiveFile(result.name || name);
    } catch (e) {
      alert(`[${name}] 加载失败: ` + e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFile(initialFile);
  }, [initialFile, loadFile]);

  const handleSave = useCallback(async () => {
    const name = activeFileRef.current;
    setSaving(true);
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, data: dataRef.current }),
      });
      const result = await res.json();
      if (!result.success) alert(`[${name}] 保存失败: ` + result.error);
    } catch (e) {
      alert(`[${name}] 保存失败: ` + e);
    }
    setSaving(false);
  }, []);

  useEffect(() => {
    const onSave = () => handleSave();
    const el = document.querySelector(`[data-pane="${side}"]`);
    el?.addEventListener("resume-save", onSave);
    return () => el?.removeEventListener("resume-save", onSave);
  }, [handleSave, side]);

  return (
    <div
      data-pane={side}
      tabIndex={-1}
      onFocusCapture={onFocusPane}
      onMouseDown={onFocusPane}
      className={`resume-pane flex flex-col items-center min-w-0 flex-1 outline-none ${printActive ? "print-active" : "print-inactive"}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-2 mb-4 print:hidden w-full">
        <select
          value={activeFile}
          disabled={loading || saving}
          onChange={(e) => loadFile(e.target.value)}
          className="px-3 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50 min-w-[12rem] font-mono"
          aria-label={activeFile}
          title={activeFile}
        >
          {files.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? "保存中..." : "保存"}
        </button>
        <button
          onClick={onPrint}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all"
        >
          <Printer size={14} />
          打印
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground py-20 print:hidden">加载中…</div>
      ) : (
        <ResumeDocument data={data} setData={setData} />
      )}
    </div>
  );
}

export default function App() {
  const [files, setFiles] = useState<string[]>([]);
  const [leftFile, setLeftFile] = useState(DEFAULT_LEFT);
  const [rightFile, setRightFile] = useState(DEFAULT_RIGHT);
  const [ready, setReady] = useState(false);
  const [printSide, setPrintSide] = useState<"left" | "right" | null>(null);
  const focusedSide = useRef<"left" | "right">("left");

  useEffect(() => {
    (async () => {
      let list = [DEFAULT_LEFT];
      try {
        const res = await fetch("/api/resumes");
        const result = await res.json();
        if (Array.isArray(result.files) && result.files.length > 0) {
          list = result.files;
        }
      } catch {
        // keep defaults
      }
      setFiles(list);
      setLeftFile(list.includes(DEFAULT_LEFT) ? DEFAULT_LEFT : list[0]);
      setRightFile(
        list.includes(DEFAULT_RIGHT)
          ? DEFAULT_RIGHT
          : list.find((f) => f !== DEFAULT_LEFT) || list[0]
      );
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        document
          .querySelector(`[data-pane="${focusedSide.current}"]`)
          ?.dispatchEvent(new Event("resume-save"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handlePrint = (side: "left" | "right") => {
    setPrintSide(side);
    // 等 React 把 print-active 画上再打印，避免 Safari 按旧 DOM 分页
    setTimeout(() => {
      window.print();
      setPrintSide(null);
    }, 100);
  };

  return (
    <div
      className="resume-app min-h-screen bg-[#E8E4DC] flex flex-col items-stretch py-8 px-3"
      style={{ fontFamily: "'Inter', 'Noto Sans SC', sans-serif" }}
    >
      {ready ? (
        <div className="resume-compare flex flex-col lg:flex-row gap-6 lg:gap-4 items-start justify-center w-full max-w-[1680px] mx-auto">
          <ResumePane
            side="left"
            files={files}
            initialFile={leftFile}
            printActive={printSide === "left"}
            onPrint={() => handlePrint("left")}
            onFocusPane={() => { focusedSide.current = "left"; }}
          />
          <ResumePane
            side="right"
            files={files}
            initialFile={rightFile}
            printActive={printSide === "right"}
            onPrint={() => handlePrint("right")}
            onFocusPane={() => { focusedSide.current = "right"; }}
          />
        </div>
      ) : (
        <div className="text-center text-sm text-muted-foreground py-20 print:hidden">加载中…</div>
      )}

      <style>{`
        /* 屏幕预览：模拟 A4 高度；打印时绝不用固定高度 */
        @media screen {
          .resume-page {
            padding-top: 54px;
            min-height: 1123px;
          }
        }
        @page {
          size: A4;
          margin: 0;
        }
        @media print {
          html, body, #root {
            width: auto !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .resume-app {
            min-height: 0 !important;
            height: auto !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            display: block !important;
          }
          .print\\:hidden { display: none !important; }
          .print-inactive {
            display: none !important;
            height: 0 !important;
            overflow: hidden !important;
            visibility: hidden !important;
          }
          .resume-compare {
            display: block !important;
            max-width: none !important;
            width: auto !important;
            margin: 0 !important;
            gap: 0 !important;
          }
          .print-active {
            display: block !important;
            width: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: 0 !important;
          }
          .resume-page {
            width: 210mm !important;
            max-width: 210mm !important;
            min-height: 0 !important;
            height: auto !important;
            margin: 0 !important;
            padding: 14mm 16mm 14mm !important;
            box-shadow: none !important;
            overflow: visible !important;
            box-sizing: border-box !important;
            page-break-inside: auto;
            break-inside: auto;
          }
        }
        [contenteditable]:focus { outline: none; }
      `}</style>
    </div>
  );
}
