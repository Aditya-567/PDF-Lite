import { useCallback, useEffect, useRef, useState } from "react";
import CompressPDF from "./components/CompressPDF";
import ImageConverter from "./components/ImageConverter";
import MergePDF from "./components/MergePDF";
import OCRRepair from "./components/OCRRepair";
import PDFViewer from "./components/PDFViewer";
import SecurityTool from "./components/SecurityTool";
import VisualOrganizer from "./components/VisualOrganizer";
import WordToPDF from "./components/WordToPDF";
import useStore from "./store";

const CATEGORIES = [
  "All",
  "Organize PDF",
  "Optimize PDF",
  "Convert PDF",
  "PDF Security",
  "PDF Intelligence",
];

const TOOLS = [
  {
    id: "merge",
    label: "Merge PDF",
    desc: "Combine PDFs in the order you want with the easiest PDF merger available.",
    category: "Organize PDF",
    icon: "merge",
    color: "bg-orange-500",
    component: MergePDF,
  },
  {
    id: "compress",
    label: "Compress PDF",
    desc: "Reduce file size while optimizing for maximal PDF quality.",
    category: "Optimize PDF",
    icon: "compress",
    color: "bg-green-500",
    component: CompressPDF,
  },
  {
    id: "image",
    label: "Image ↔ PDF",
    desc: "Convert images to PDF or extract images from any PDF file.",
    category: "Convert PDF",
    icon: "image",
    color: "bg-blue-500",
    component: ImageConverter,
  },
  {
    id: "word",
    label: "Word to PDF",
    desc: "Make DOC and DOCX files easy to read by converting them to PDF.",
    category: "Convert PDF",
    icon: "word",
    color: "bg-blue-600",
    component: WordToPDF,
  },
  {
    id: "visual",
    label: "Visual Organizer",
    desc: "Visually rearrange, rotate, and delete pages in your PDF document.",
    category: "Organize PDF",
    icon: "visual",
    color: "bg-purple-500",
    component: VisualOrganizer,
  },
  {
    id: "security",
    label: "PDF Security",
    desc: "Protect your PDF with a password or remove existing encryption.",
    category: "PDF Security",
    icon: "security",
    color: "bg-red-600",
    component: SecurityTool,
  },
  {
    id: "ocr",
    label: "OCR & Repair",
    desc: "Extract text from scanned PDFs using optical character recognition.",
    category: "PDF Intelligence",
    icon: "ocr",
    color: "bg-teal-500",
    component: OCRRepair,
  },
];

function ToolIcon({ type, color }) {
  const base = `w-12 h-12 rounded-xl ${color} flex items-center justify-center shadow-sm`;
  const icons = {
    merge: (
      <div className={base}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="3" width="9" height="13" rx="1.5" fill="white" fillOpacity="0.55" />
          <rect x="13" y="8" width="9" height="13" rx="1.5" fill="white" />
          <path d="M8 13h4M10 10l2 3-2 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    compress: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="2" fill="white" fillOpacity="0.2" />
          <path d="M8 8l-4 4 4 4M16 8l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 4v16" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    ),
    image: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="5" width="13" height="14" rx="2" fill="white" fillOpacity="0.45" />
          <rect x="9" y="8" width="13" height="11" rx="2" fill="white" />
          <path d="M12 16l2.5-3 2 2.5 2.5-3.5 2 4H11z" fill="rgba(59,130,246,0.3)" />
          <circle cx="13.5" cy="13" r="1" fill="rgba(59,130,246,0.4)" />
        </svg>
      </div>
    ),
    word: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="4" width="11" height="15" rx="2" fill="white" fillOpacity="0.45" />
          <rect x="11" y="7" width="11" height="13" rx="2" fill="white" />
          <text x="16.5" y="18" textAnchor="middle" fill="#2563eb" fontSize="7.5" fontWeight="800" fontFamily="Arial">W</text>
        </svg>
      </div>
    ),
    visual: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" fill="white" fillOpacity="0.45" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="white" fillOpacity="0.65" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" fill="white" fillOpacity="0.65" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="white" />
          <path d="M9.5 7H14.5M7 10V14M17 10V14M9.5 17H14.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
    ),
    security: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 3L4 7v5c0 4.4 3.4 8.5 8 9.5 4.6-1 8-5.1 8-9.5V7L12 3z" fill="white" fillOpacity="0.85" />
          <path d="M9 12l2 2 4-4" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    ocr: (
      <div className={base}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="5" width="14" height="14" rx="2" fill="white" fillOpacity="0.45" />
          <rect x="8" y="8" width="14" height="11" rx="2" fill="white" />
          <path d="M11 13h5M11 16h3" stroke="#0d9488" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="7" r="3" fill="white" stroke="#0d9488" strokeWidth="1.5" />
          <path d="M20.5 9.5L23 12" stroke="#0d9488" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    ),
  };
  return icons[type] ?? null;
}

function TiltCard({ children, onClick }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rotX: 0, rotY: 0, active: false });

  const onMouseMove = (e) => {
    const card = ref.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    const rotY = ((x / width) - 0.5) * 22;
    const rotX = ((y / height) - 0.5) * -16;
    setTilt({ rotX, rotY, active: true });
  };

  const onMouseLeave = () => {
    setTilt({ rotX: 0, rotY: 0, active: false });
  };

  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="bg- border border-gray-200 rounded shadow-md p-5 text-left transition-shadow duration-200 group relative overflow-hidden"
      style={{
        transform: `perspective(700px) rotateX(${tilt.rotX}deg) rotateY(${tilt.rotY}deg) scale3d(${tilt.active ? 1.06 : 1}, ${tilt.active ? 1.06 : 1}, 1)`,
        transition: tilt.active
          ? "transform 0.08s ease, box-shadow 0.08s ease"
          : "transform 0.45s cubic-bezier(.03,.98,.52,.99), box-shadow 0.45s ease",
        boxShadow: tilt.active
          ? "0 20px 40px -8px rgba(0,0,0,0.18), 0 4px 12px -2px rgba(0,0,0,0.1)"
          : "",
        willChange: "transform",
      }}
    >
      {/* Infinite left-to-right shine sweep */}
      <span
        aria-hidden
        className="card-shine-sweep"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "45%",
          height: "100%",
          background: "linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.55) 50%, transparent 80%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      <span style={{ position: "relative", zIndex: 2, display: "contents" }}>
        {children}
      </span>
    </button>
  );
}

const HERO_WORDS = ["PDF", "Images", "Documents", "Scans", "Files"];

function Logo({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 focus:outline-none">
      <img src="logo.svg" alt="PDF Lite" className="w-10 h-10" />
      <span className="text-[1.25rem] font-extrabold text-gray-900 tracking-tight">
        PDF Lite
      </span>
    </button>
  );
}

// Category accent colours used in the dropdown
const CATEGORY_COLORS = {
  "Organize PDF": "text-orange-500",
  "Optimize PDF": "text-green-500",
  "Convert PDF": "text-blue-500",
  "PDF Security": "text-red-600",
  "PDF Intelligence": "text-teal-500",
};

function ToolsMenu({ onSelect, activeTool }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) close(); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, close]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, close]);

  // Group tools by category
  const grouped = TOOLS.reduce((acc, tool) => {
    if (!acc[tool.category]) acc[tool.category] = [];
    acc[tool.category].push(tool);
    return acc;
  }, {});

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded border ${open
            ? "bg-gray-900 text-white border-gray-900"
            : "text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-900"
          }`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
          <rect x="3" y="5" width="18" height="2" rx="1" fill="currentColor" />
          <rect x="3" y="11" width="18" height="2" rx="1" fill="currentColor" />
          <rect x="3" y="17" width="18" height="2" rx="1" fill="currentColor" />
        </svg>
        Tools
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none"
          className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-xl z-50 py-2 overflow-hidden">
          {Object.entries(grouped).map(([category, tools], gi) => (
            <div key={category}>
              {gi > 0 && <div className="my-1 border-t border-gray-100" />}
              <p className={`px-4 pt-1.5 pb-0.5 text-[0.68rem] font-bold uppercase tracking-widest ${CATEGORY_COLORS[category] ?? "text-gray-400"}`}>
                {category}
              </p>
              {tools.map((tool) => {
                const isActive = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => { onSelect(tool.id); close(); }}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors text-left ${isActive
                        ? "bg-gray-900 text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${tool.color}`} />
                    {tool.label}
                    {isActive && (
                      <span className="ml-auto text-[0.65rem] font-bold uppercase tracking-wide bg-white/20 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { previewFile } = useStore();
  const [activeTool, setActiveTool] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");

  // Typewriter state
  const [wordIdx, setWordIdx] = useState(0);
  const [displayed, setDisplayed] = useState(HERO_WORDS[0]);
  const [charIdx, setCharIdx] = useState(HERO_WORDS[0].length);
  const [isTyping, setIsTyping] = useState(false);
  const [cursorOn, setCursorOn] = useState(true);

  useEffect(() => {
    const word = HERO_WORDS[wordIdx];
    let t;
    if (isTyping) {
      if (charIdx < word.length) {
        t = setTimeout(() => { setDisplayed(word.slice(0, charIdx + 1)); setCharIdx((c) => c + 1); }, 100);
      } else {
        t = setTimeout(() => setIsTyping(false), 1600);
      }
    } else {
      if (charIdx > 0) {
        t = setTimeout(() => { setDisplayed(word.slice(0, charIdx - 1)); setCharIdx((c) => c - 1); }, 55);
      } else {
        const next = (wordIdx + 1) % HERO_WORDS.length;
        setWordIdx(next);
        setIsTyping(true);
      }
    }
    return () => clearTimeout(t);
  }, [isTyping, charIdx, wordIdx]);

  useEffect(() => {
    const id = setInterval(() => setCursorOn((v) => !v), 500);
    return () => clearInterval(id);
  }, []);

  const showHome = activeTool === null;
  const goHome = () => setActiveTool(null);
  const goTools = () => document.getElementById("tools-section")?.scrollIntoView({ behavior: "smooth" });

  const filteredTools =
    activeCategory === "All" ? TOOLS : TOOLS.filter((t) => t.category === activeCategory);
  const ActiveComponent = activeTool ? TOOLS.find((t) => t.id === activeTool)?.component : null;

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">

      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo onClick={goHome} />
          <nav className="flex items-center gap-7">
            <button
              onClick={goHome}
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              How It Works
            </button>
            <a
              href="#"
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span>⭐</span>
              <span>GitHub</span>
            </a>
            <ToolsMenu onSelect={setActiveTool} activeTool={activeTool} />
            <button
              onClick={goTools}
              className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 active:bg-red-800 text-white text-sm font-bold transition-colors shadow-sm"
            >
              Get Started
            </button>
          </nav>
        </div>
      </header>

      {showHome ? (
        /* ── Home View: Hero + Tool Grid ── */
        <main className="flex-1 flex flex-col">
          {/* Hero */}
          <section className="flex flex-col items-center justify-center px-6 pt-14 text-center">
            <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 leading-[1.1] max-w-6xl">
              Process Any{" "}
              <span className="inline-flex bg-red-600 text-white px-4 pt-1.5 pb-3 ">
                {displayed}
                <span
                  className="ml-0.5   font-light transition-opacity duration-100"
                  style={{ opacity: cursorOn ? 1 : 0 }}
                >
                  |
                </span>
              </span>
            </h1>
            <p className="mt-8 text-md text-[#777] max-w-3xl leading-[2]">
              Merge, compress, convert, and secure your PDFs — entirely in your browser.
              No uploads. No accounts. Just instant results. <span className=" text-white bg-red-600 px-3 py-1"> Because your privacy matters.</span>
            </p>

          </section>

          {/* Tool Grid */}
          <section id="tools-section" className="flex-1 bg-gray-50/60">
            <div className="max-w-7xl mx-auto px-6 py-10">
              {/* Category filter pills */}
              <div className="flex flex-wrap justify-center gap-2.5 mb-10">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2 shadow-md rounded text-sm font-medium border transition-colors ${activeCategory === cat
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-700 border-gray-300 hover:border-gray-500 hover:text-gray-900"
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Tool cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredTools.map((tool) => (
                  <TiltCard key={tool.id} onClick={() => setActiveTool(tool.id)}>
                    <ToolIcon type={tool.icon} color={tool.color} />
                    <h3 className="mt-4 text-[0.95rem] font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                      {tool.label}
                    </h3>
                    <p className="mt-1.5 text-[0.8rem] text-gray-500 leading-relaxed">
                      {tool.desc}
                    </p>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ── Tool View ── */
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <main className={`overflow-y-auto p-6 transition-all duration-300 ${previewFile ? "w-1/2" : "w-full"}`}>
            <button
              onClick={goHome}
              className="mb-5 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              ← All Tools
            </button>
            <ActiveComponent />
          </main>
          {previewFile && (
            <aside className="w-[40%] p-4 overflow-hidden flex flex-col">
              <PDFViewer />
            </aside>
          )}
        </div>
      )}

      {!showHome && (
        <footer className="text-center text-xs text-gray-400 py-4 border-t shrink-0">
          PDF Lite — All files processed in-memory for privacy
        </footer>
      )}
    </div>
  );
}
