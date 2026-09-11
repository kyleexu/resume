import React, { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Printer, Save } from "lucide-react";

const THEME_STORAGE_KEY = "resume-theme";
const THEMES = [
  { id: "warm", label: "暖金", swatch: "#B08B57" },
  { id: "navy", label: "藏蓝", swatch: "#2C4A7C" },
  { id: "forest", label: "松绿", swatch: "#3D6B4F" },
  { id: "slate", label: "石墨", swatch: "#3F3F46" },
  { id: "burgundy", label: "酒红", swatch: "#8B3A42" },
  { id: "teal", label: "青墨", swatch: "#2A6F6A" },
] as const;
type ThemeId = (typeof THEMES)[number]["id"];

function isThemeId(value: string | null): value is ThemeId {
  return THEMES.some((t) => t.id === value);
}

function applyTheme(id: ThemeId) {
  document.documentElement.setAttribute("data-theme", id);
}

type ResumeData = {
  name: string;
  title: string;
  email: string;
  phone: string;
  education: { school: string; major: string; degree: string; period: string };
  jobs: { company: string; dept: string; role: string; period: string }[];
  projects: {
    name: string;
    company: string;
    period: string;
    tags: string[];
    description: string;
    items: [string, string][];
  }[];
  skills: [string, string][];
};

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
      className={`outline-none focus:bg-focus focus:ring-1 focus:ring-accent/40 rounded-sm transition-colors cursor-text ${className}`}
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
      className="inline-block font-mono text-[10px] tracking-wide px-1.5 py-0.5 bg-secondary text-muted-foreground rounded-sm mr-1 mb-1 leading-tight outline-none focus:bg-focus focus:ring-1 focus:ring-accent/40 transition-colors cursor-text"
    >
      {value}
    </span>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3 mt-2.5 mb-2">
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
  setData: React.Dispatch<React.SetStateAction<ResumeData | null>>;
}) {
  const update = (path: string[], value: string) => {
    setData((prev) => {
      if (!prev) return prev;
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
      <div className="pb-2 mb-0">
        <Editable
          as="h1"
          className="text-[28px] font-mono font-bold tracking-wide text-foreground block leading-none"
          value={data.name}
          onChange={(v) => update(["name"], v)}
        />
        <div className="h-px bg-border mt-2 mb-2" />
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Editable
            as="p"
            className="text-sm text-muted-foreground shrink-0"
            value={data.title}
            onChange={(v) => update(["title"], v)}
          />
          <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground font-mono ml-auto">
            <Editable value={data.email} onChange={(v) => update(["email"], v)} />
            <span className="text-muted-foreground/80">｜</span>
            <Editable value={data.phone} onChange={(v) => update(["phone"], v)} />
          </div>
        </div>
      </div>

      <SectionTitle>教育经历</SectionTitle>
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2 flex-wrap">
          <Editable as="span" className="font-semibold text-sm text-foreground" value={data.education.school} onChange={(v) => update(["education", "school"], v)} />
          <span className="text-muted-foreground text-xs">｜</span>
          <Editable as="span" className="text-xs text-muted-foreground" value={data.education.major} onChange={(v) => update(["education", "major"], v)} />
          <span className="text-muted-foreground text-xs">｜</span>
          <Editable as="span" className="text-xs text-muted-foreground" value={data.education.degree ?? ""} onChange={(v) => update(["education", "degree"], v)} />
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
                        if (!prev) return prev;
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
                          if (!prev) return prev;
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
                          if (!prev) return prev;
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
          <div key={si} className="text-foreground leading-relaxed">
            <Editable
              as="span"
              className="font-semibold"
              value={title + "："}
              onChange={(val) => {
                setData((prev) => {
                  if (!prev) return prev;
                  const next = JSON.parse(JSON.stringify(prev));
                  next.skills[si][0] = val.replace(/：$/, "");
                  return next;
                });
              }}
            />
            <Editable
              as="span"
              value={desc}
              onChange={(val) => {
                setData((prev) => {
                  if (!prev) return prev;
                  const next = JSON.parse(JSON.stringify(prev));
                  next.skills[si][1] = val;
                  return next;
                });
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [files, setFiles] = useState<string[]>([]);
  const [activeFile, setActiveFile] = useState<string>("");
  const [data, setData] = useState<ResumeData | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    const next = isThemeId(saved) ? saved : "warm";
    applyTheme(next);
    return next;
  });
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
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/resumes");
        const result = await res.json();
        const list: string[] = Array.isArray(result.files) ? result.files : [];
        setFiles(list);
        if (list.length === 0) {
          setData(null);
          setActiveFile("");
          setLoading(false);
          alert("未找到 resume_*.json，请在 src/data/ 下添加简历文件");
          return;
        }
        await loadFile(result.default || list[0]);
      } catch (e) {
        alert(`扫描简历文件失败: ` + e);
        setLoading(false);
      }
    })();
  }, [loadFile]);

  const handleThemeChange = (id: ThemeId) => {
    setTheme(id);
    applyTheme(id);
    localStorage.setItem(THEME_STORAGE_KEY, id);
  };

  const handleCreate = useCallback(async () => {
    const input = window.prompt("新简历文件名（将保存为 resume_xxx.json）", "untitled");
    if (input == null) return;
    const name = input.trim();
    if (!name) {
      alert("文件名不能为空");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = await res.json();
      if (!result.success) {
        alert("创建失败: " + (result.error || res.statusText));
        return;
      }
      const created: string = result.name;
      setFiles((prev) => [...prev, created].sort((a, b) => a.localeCompare(b)));
      await loadFile(created);
    } catch (e) {
      alert("创建失败: " + e);
    } finally {
      setSaving(false);
    }
  }, [loadFile]);

  const handleSave = useCallback(async () => {
    const name = activeFileRef.current;
    const current = dataRef.current;
    if (!name || !current) return;
    setSaving(true);
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, data: current }),
      });
      const result = await res.json();
      if (!result.success) alert(`[${name}] 保存失败: ` + result.error);
    } catch (e) {
      alert(`[${name}] 保存失败: ` + e);
    }
    setSaving(false);
  }, []);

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

  const handlePrint = () => {
    setTimeout(() => window.print(), 50);
  };

  return (
    <div
      className="resume-app min-h-screen bg-canvas flex flex-col items-center py-4 px-3"
      style={{ fontFamily: "'Inter', 'Noto Sans SC', sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2 mb-2 print:hidden w-full">
        <select
          value={activeFile}
          disabled={loading || saving || files.length === 0}
          onChange={(e) => loadFile(e.target.value)}
          className="px-3 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50 min-w-[12rem] font-mono"
          aria-label="选择简历文件"
          title={activeFile || "选择简历文件"}
        >
          {files.length === 0 ? (
            <option value="">无 resume_*.json</option>
          ) : (
            files.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))
          )}
        </select>
        <button
          onClick={handleCreate}
          disabled={saving || loading}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50"
        >
          <Plus size={14} />
          新建
        </button>
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-card border border-border"
          role="radiogroup"
          aria-label="配色方案"
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              title={t.label}
              aria-label={t.label}
              onClick={() => handleThemeChange(t.id)}
              className={`size-5 rounded-full border transition-transform ${
                theme === t.id
                  ? "border-transparent ring-2 ring-offset-1 ring-accent scale-110"
                  : "border-black/15 hover:scale-110"
              }`}
              style={{ backgroundColor: t.swatch }}
            />
          ))}
        </div>
        <button
          onClick={handleSave}
          disabled={saving || loading || !data || !activeFile}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? "保存中..." : "保存"}
        </button>
        <button
          onClick={handlePrint}
          disabled={!data}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-full bg-card text-foreground border border-border hover:border-accent/50 transition-all disabled:opacity-50"
        >
          <Printer size={14} />
          打印
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground py-20 print:hidden">加载中…</div>
      ) : data ? (
        <ResumeDocument data={data} setData={setData} />
      ) : (
        <div className="text-sm text-muted-foreground py-20 print:hidden">暂无简历数据</div>
      )}

      <style>{`
        @media screen {
          .resume-page {
            padding-top: 36px;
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
