import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import useStore from "../store";

// Point pdfjs at its worker bundled with the package (Vite resolves ?url)
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function PDFViewer() {
  const { previewFile, zoom, currentPage, totalPages, setTotalPages, setCurrentPage, setZoom, closePreview } =
    useStore();

  if (!previewFile) return null;

  const pageWidth = Math.round(600 * zoom);

  return (
    <div className="flex flex-col h-full bg-gray-200 border border-gray-200 rounded overflow-hidden select-none">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-gray-900 text-white text-xs shrink-0">
        {/* File name */}
        <span className="truncate max-w-[200px] text-gray-300" title={previewFile.name}>
          📄 {previewFile.name}
        </span>

        {/* Page controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-40"
          >
            ‹
          </button>
          <span className="w-20 text-center">
            {currentPage} / {totalPages || "…"}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-40"
          >
            ›
          </button>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(zoom - 0.25)}
            className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600"
          >
            −
          </button>
          <span className="w-14 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom(zoom + 0.25)}
            className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600"
          >
            +
          </button>
        </div>

        {/* Close */}
        <button
          onClick={closePreview}
          className="ml-2 px-2 py-1 rounded bg-red-700 hover:bg-red-600"
          title="Close preview"
        >
          ✕
        </button>
      </div>

      {/* PDF canvas area */}
      <div className="flex-1 overflow-auto flex justify-center py-4">
        <Document
          file={previewFile.url}
          onLoadSuccess={({ numPages }) => setTotalPages(numPages)}
          loading={
            <div className="text-gray-400 text-sm mt-20">Loading PDF…</div>
          }
          error={
            <div className="text-red-400 text-sm mt-20">Failed to load PDF.</div>
          }
        >
          <Page
            pageNumber={currentPage}
            width={pageWidth}
            renderTextLayer
            renderAnnotationLayer
          />
        </Document>
      </div>
    </div>
  );
}
