import { useState } from "react";
import { wordToPDF } from "../api";
import useStore from "../store";
import { Alert, Button, Card, FileDropzone, ResultBar } from "./shared";

export default function WordToPDF() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // Blob
  const [error, setError] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const handle = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const blob = await wordToPDF(file);
      openPreview(blob, "document.pdf");
      setResult(blob);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Word → PDF">
      <FileDropzone
        accept={{ "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }}
        files={file ? [file] : []}
        onChange={(f) => { setFile(f); setResult(null); }}
        label="Drag & drop a .docx file here, or click to select"
      />
      {file && (
        <Button onClick={handle} loading={loading}>
          Convert to PDF
        </Button>
      )}
      <ResultBar
        blob={result}
        filename="document.pdf"
        label="Conversion complete — preview opened on the right."
      />
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
