import { useState } from "react";
import { Card, Alert, FileDropzone, Button, ModeToggle, ResultBar } from "./shared";
import { jpgToPDF, pdfToJPG } from "../api";
import useStore from "../store";

export default function ImageConverter() {
  const [mode, setMode] = useState("to-pdf");
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { blob, filename }
  const [error, setError] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const switchMode = (m) => {
    setMode(m);
    setFiles([]);
    setFile(null);
    setResult(null);
    setError(null);
  };

  const handle = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      if (mode === "to-pdf") {
        const blob = await jpgToPDF(files);
        openPreview(blob, "images.pdf");
        setResult({ blob, filename: "images.pdf" });
      } else {
        const blob = await pdfToJPG(file);
        setResult({ blob, filename: "pages.zip" });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const ready = mode === "to-pdf" ? files.length > 0 : !!file;

  // clear result when files change
  const onChangeFiles = (f) => { setFiles(f); setResult(null); };
  const onChangeFile = (f) => { setFile(f); setResult(null); };

  return (
    <Card title="Image ↔ PDF Converter">
      <ModeToggle
        options={[
          ["to-pdf", "🖼️ Images → PDF"],
          ["to-jpg", "📄 PDF → JPGs (ZIP)"],
        ]}
        value={mode}
        onChange={switchMode}
      />
      {mode === "to-pdf" ? (
        <FileDropzone
          accept={{ "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] }}
          multiple
          files={files}
          onChange={onChangeFiles}
          label="Drag & drop images here, or click to select"
        />
      ) : (
        <FileDropzone
          accept={{ "application/pdf": [".pdf"] }}
          files={file ? [file] : []}
          onChange={onChangeFile}
          label="Drag & drop a PDF here, or click to select"
        />
      )}
      {ready && (
        <Button onClick={handle} loading={loading}>
          {mode === "to-pdf" ? "Convert to PDF" : "Extract Pages as JPGs"}
        </Button>
      )}
      <ResultBar
        blob={result?.blob}
        filename={result?.filename}
        label={
          result?.filename === "images.pdf"
            ? "PDF created — preview opened on the right."
            : "JPG pages ready."
        }
        mimeType={
          result?.filename === "pages.zip" ? "application/zip" : "application/pdf"
        }
      />
        <Alert />
    
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
