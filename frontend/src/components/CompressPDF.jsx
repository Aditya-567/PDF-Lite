import { useState } from "react";
import { compressPDF } from "../api";
import useStore from "../store";
import { Alert, Button, Card, FileDropzone, ResultBar } from "./shared";

const LEVELS = [
  { id: "low", label: "Low", desc: "Minimal loss · best for text PDFs", quality: 90, max_px: 2400 },
  { id: "medium", label: "Medium", desc: "Balanced · good for most documents", quality: 75, max_px: 1200 },
  { id: "high", label: "High", desc: "Smaller file · slight image quality loss", quality: 55, max_px: 900 },
  { id: "maximum", label: "Maximum", desc: "Smallest file · noticeable image degradation", quality: 35, max_px: 600 },
];

export default function CompressPDF() {
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const handle = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const preset = LEVELS.find((l) => l.id === level);
      const { blob, originalSize, newSize, reduction } = await compressPDF(file, preset.quality, preset.max_px);
      openPreview(blob, "compressed.pdf");
      setResult({ blob, originalSize, newSize, reduction });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="PDF Compressor">
      <FileDropzone
        accept={{ "application/pdf": [".pdf"] }}
        files={file ? [file] : []}
        onChange={(f) => { setFile(f); setResult(null); }}
        label="Drag & drop a PDF here, or click to select"
      />

      {/* Compression level selector */}
      <div className="mt-4  grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLevel(l.id)}
            className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${level === l.id
                ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                : "border-gray-200 bg-white hover:border-blue-300"
              }`}
          >
            <span className={`text-sm font-semibold ${level === l.id ? "text-blue-700" : "text-gray-700"
              }`}>{l.label}</span>
            <span className="mt-0.5 text-[11px] leading-tight text-gray-500">{l.desc}</span>
          </button>
        ))}
      </div>

      {file && (
        <Button onClick={handle} loading={loading}>
          Optimize &amp; Compress
        </Button>
      )}
      {result && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            ["Original", result.originalSize],
            ["Compressed", result.newSize],
            ["Saved", result.reduction],
          ].map(([label, value]) => (
            <div key={label} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="font-semibold text-gray-800 mt-1 text-sm">{value}</p>
            </div>
          ))}
        </div>
      )}
      <ResultBar
        blob={result?.blob}
        filename="compressed.pdf"
        label="Compression complete — preview opened on the right."
        extra={result ? `${result.originalSize} → ${result.newSize} (saved ${result.reduction})` : null}
      />
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
