import { useState } from "react";
import { Card, Alert, Button, ResultBar } from "./shared";
import { previewPDF, reorderPDF } from "../api";
import useStore from "../store";
import { useDropzone } from "react-dropzone";

export default function VisualOrganizer() {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loadingPrev, setLoadingPrev] = useState(false);
  const [loadingReorder, setLoadingReorder] = useState(false);
  const [error, setError] = useState(null);
  const [resultBlob, setResultBlob] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
    onDrop: ([f]) => {
      if (!f) return;
      setFile(f);
      setPages([]);
      setSelected([]);
      setResultBlob(null);
    },
  });

  const loadPreviews = async () => {
    setError(null);
    setPages([]);
    setSelected([]);
    setLoadingPrev(true);
    try {
      const data = await previewPDF(file);
      setPages(data.pages);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingPrev(false);
    }
  };

  const togglePage = (idx) => {
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleReorder = async () => {
    setError(null);
    setResultBlob(null);
    setLoadingReorder(true);
    try {
      const blob = await reorderPDF(file, selected);
      openPreview(blob, "reordered.pdf");
      setResultBlob(blob);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingReorder(false);
    }
  };

  return (
    <Card title="Visual Page Organizer">
      {/* File dropzone */}
      <div
        {...getRootProps()}
        className={`rounded-lg border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
          isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"
        }`}
      >
        <input {...getInputProps()} />
        <p className="text-sm text-gray-500">
          {file ? `📄 ${file.name}` : "Drag & drop a PDF here, or click to select"}
        </p>
      </div>

      {file && (
        <button
          onClick={loadPreviews}
          disabled={loadingPrev}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loadingPrev ? "Loading…" : "Load Page Previews"}
        </button>
      )}

      {/* Thumbnails grid */}
      {pages.length > 0 && (
        <>
          <p className="mt-5 mb-2 text-sm text-gray-500">
            Click pages in the order you want — the badge shows position in the new PDF:
          </p>
          <div className="grid grid-cols-5 gap-3">
            {pages.map((p) => {
              const selIdx = selected.indexOf(p.index);
              const isSelected = selIdx !== -1;
              return (
                <div
                  key={p.index}
                  onClick={() => togglePage(p.index)}
                  className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                    isSelected
                      ? "border-blue-500 shadow-md ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <img
                    src={`data:image/png;base64,${p.thumbnail}`}
                    alt={`Page ${p.index + 1}`}
                    className="w-full block"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-0.5 text-center">
                    Pg {p.index + 1}
                  </div>
                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow">
                      {selIdx + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {selected.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center gap-2">
              <span className="text-xs font-medium text-blue-700">New order:</span>
              <span className="text-xs text-blue-600">
                {selected.map((i) => `Pg ${i + 1}`).join(" → ")}
              </span>
              <button
                onClick={() => setSelected([])}
                className="ml-auto text-xs text-blue-500 hover:text-blue-700"
              >
                Clear
              </button>
            </div>
          )}

          {selected.length > 0 && (
            <Button onClick={handleReorder} loading={loadingReorder}>
              Create Reordered PDF ({selected.length} pages)
            </Button>
          )}
        </>
      )}

      <ResultBar
        blob={resultBlob}
        filename="reordered.pdf"
        label="Reordered PDF ready — preview opened on the right."
      />
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
