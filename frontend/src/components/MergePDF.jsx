import { useState } from "react";
import { Card, Alert, FileDropzone, Button, ResultBar } from "./shared";
import { mergePDFs } from "../api";
import useStore from "../store";

export default function MergePDF() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { blob, size }
  const [error, setError] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const handle = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const { blob, size } = await mergePDFs(files);
      openPreview(blob, "merged.pdf");
      setResult({ blob, size });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Merge PDFs">
      <FileDropzone
        accept={{ "application/pdf": [".pdf"] }}
        multiple
        files={files}
        onChange={(f) => { setFiles(f); setResult(null); }}
        label="Drag & drop PDFs here, or click to select"
      />
      {files.length === 1 && (
        <Alert type="info">Select at least 2 PDF files to merge.</Alert>
      )}
      {files.length >= 2 && (
        <Button onClick={handle} loading={loading}>
          Merge {files.length} PDFs
        </Button>
      )}
      <ResultBar
        blob={result?.blob}
        filename="merged.pdf"
        label="Merge complete — preview opened on the right."
        extra={result ? `Size: ${result.size}` : null}
      />
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
