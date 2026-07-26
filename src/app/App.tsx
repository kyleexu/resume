import React, { useCallback, useEffect, useRef, useState } from "react";
import { Printer, Save } from "lucide-react";
import defaultData from "../data/resume.json";

type ResumeData = typeof defaultData;

const DEFAULT_FILE = "resume.json";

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

export default function App() {
  const [data, setData] = useState<ResumeData>(defaultData);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<string[]>([DEFAULT_FILE]);
  const [activeFile, setActiveFile] = useState(DEFAULT_FILE);
  const dataRef = useRef(data);
  dataRef.current = data;
  const activeFileRef = useRef(activeFile);
  activeFileRef.current = activeFile;

  const handlePrint = () => window.print();

  const loadFile = useCallback(async (name: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/resume?name=${encodeURIComponent(name)}`);
      const result = await res.json();
      if (!res.ok) {
        alert("加载失败: " + (result.error || res.statusText));
        return;
      }
      setData(result.data as ResumeData);
      setActiveFile(result.name || name);
    } catch (e) {
      alert("加载失败: " + e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/resumes");
        const result = await res.json();
        if (Array.isArray(result.files) && result.files.length > 0) {
          setFiles(result.files);
        }
      } catch {
        // keep default list
      }
      await loadFile(DEFAULT_FILE);
    })();
  }, [loadFile]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: activeFileRef.current, data: dataRef.current }),
      });
      const result = await res.json();
      if (!result.success) alert("保存失败: " + result.error);
    } catch (e) {
      alert("保存失败: " + e);
    }
    setSaving(false);
  }, []);

  // Cmd+S / Ctrl+S 快捷键保存
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave]);

  const handleFileChange = async (name: string) => {
    if (name === activeFile) return;
    await loadFile(name);
  };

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
      className="min-h-screen bg-[#E8E4DC] flex flex-col items-center py-10 px-4 print:bg-white print:p-0 print:block"
      style={{ fontFamily: "'Inter', 'Noto Sans SC', sans-serif" }}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6 print:hidden">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <span className="text-muted-foreground whitespace-nowrap">数据文件</span>
          <select
            value={activeFile}
            disabled={loading || saving}
            onChange={(e) => handleFileChange(e.target.value)}
            className="px-3 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50 min-w-[10rem]"
          >
            {files.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? "保存中..." : "保存"}
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all"
        >
          <Printer size={14} />
          打印 / 导出 PDF
        </button>
      </div>

      {/* Resume — 794×1123px ≈ A4 @ 96dpi；打印时用 mm 强制 A4 */}
      <div
        className="resume-page bg-card w-full max-w-[794px] shadow-xl print:shadow-none px-10 pb-6"
        style={{ fontFamily: "'Inter', 'Noto Sans SC', sans-serif", paddingTop: '54px', minHeight: '1123px' }}
      >
        {/* ── Header ── */}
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

        {/* ── 教育经历 ── */}
        <SectionTitle>教育经历</SectionTitle>
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <Editable as="span" className="font-semibold text-sm text-foreground" value={data.education.school} onChange={(v) => update(["education", "school"], v)} />
            <span className="text-muted-foreground text-xs">｜</span>
            <Editable as="span" className="text-xs text-muted-foreground" value={data.education.major} onChange={(v) => update(["education", "major"], v)} />
          </div>
          <Editable as="span" className="text-xs text-muted-foreground font-mono" value={data.education.period} onChange={(v) => update(["education", "period"], v)} />
        </div>

        {/* ── 工作经历 ── */}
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

        {/* ── 项目经历 ── */}
        <SectionTitle>项目经历</SectionTitle>
        <div className="divide-y divide-dashed divide-border">
          {data.projects.map((proj, pi) => (
            <div key={pi} className={pi === 0 ? "pb-3" : pi === data.projects.length - 1 ? "pt-3" : "py-3"}>
              <div className="flex items-baseline justify-between mb-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <Editable as="h3" className="font-semibold text-sm text-foreground" value={proj.name} onChange={(v) => update(["projects", String(pi), "name"], v)} />
                  <span className="text-accent text-xs font-mono">{proj.company}</span>
                  {proj.tags.map((t, ti) => (
                    <TechTag key={ti} value={t} onChange={(v) => {
                      setData((prev) => {
                        const next = JSON.parse(JSON.stringify(prev));
                        next.projects[pi].tags[ti] = v;
                        return next;
                      });
                    }} />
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
                      <Editable as="span" className="font-semibold" value={k + "："} onChange={(val) => {
                        setData((prev) => {
                          const next = JSON.parse(JSON.stringify(prev));
                          next.projects[pi].items[ii][0] = val.replace(/：$/, "");
                          return next;
                        });
                      }} />
                      <Editable as="span" value={v} onChange={(val) => {
                        setData((prev) => {
                          const next = JSON.parse(JSON.stringify(prev));
                          next.projects[pi].items[ii][1] = val;
                          return next;
                        });
                      }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── 专业技能 ── */}
        <SectionTitle>专业技能</SectionTitle>
        <div className="space-y-1.5 text-xs">
          {data.skills.map(([title, desc], si) => (
            <div key={si} className="flex gap-0 items-start">
              <Editable as="span" className="font-semibold text-foreground w-28 shrink-0 pt-0.5" value={title + "："} onChange={(val) => {
                setData((prev) => {
                  const next = JSON.parse(JSON.stringify(prev));
                  next.skills[si][0] = val.replace(/：$/, "");
                  return next;
                });
              }} />
              <div className="flex-1">
                <Editable as="span" className="text-foreground leading-relaxed" value={desc} onChange={(val) => {
                  setData((prev) => {
                    const next = JSON.parse(JSON.stringify(prev));
                    next.skills[si][1] = val;
                    return next;
                  });
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-6 text-xs text-[#8C8680] print:hidden">
        A4 格式 · 可切换数据文件（默认 resume.json）· 点击文字可直接编辑 · Cmd/Ctrl+S 保存到当前文件
      </p>

      <style>{`
        /* Safari 对 size: A4 支持差，用 210mm 297mm 更稳 */
        @page {
          size: 210mm 297mm;
          margin: 0;
        }
        @media print {
          html, body {
            width: 210mm;
            height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #root {
            width: 210mm;
            height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print\\:hidden { display: none !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:bg-white { background: white !important; }
          .print\\:p-0 { padding: 0 !important; }
          .print\\:block { display: block !important; }
          .resume-page {
            width: 210mm !important;
            max-width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            overflow: hidden;
            box-sizing: border-box;
          }
        }
        [contenteditable]:focus { outline: none; }
      `}</style>
    </div>
  );
}
