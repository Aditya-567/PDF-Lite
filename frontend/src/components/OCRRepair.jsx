import { useState } from "react";
import { Card, Alert, FileDropzone, Button, ResultBar } from "./shared";
import { ocrPDF, repairPDF } from "../api";
import useStore from "../store";

export default function OCRRepair() {
  // OCR state
  const [ocrFile, setOcrFile] = useState(null);
  const [language, setLanguage] = useState("eng");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrText, setOcrText] = useState(null);
  const [ocrError, setOcrError] = useState(null);

  // Repair state
  const [repairFile, setRepairFile] = useState(null);
  const [repairLoading, setRepairLoading] = useState(false);
  const [repairBlob, setRepairBlob] = useState(null);
  const [repairError, setRepairError] = useState(null);

  const openPreview = useStore((s) => s.openPreview);

  const handleOCR = async () => {
    setOcrError(null);
    setOcrText(null);
    setOcrLoading(true);
    try {
      const { text } = await ocrPDF(ocrFile, language);
      setOcrText(text);
    } catch (e) {
      setOcrError(e.message);
    } finally {
      setOcrLoading(false);
    }
  };

  const handleRepair = async () => {
    setRepairError(null);
    setRepairBlob(null);
    setRepairLoading(true);
    try {
      const blob = await repairPDF(repairFile);
      openPreview(blob, "repaired.pdf");
      setRepairBlob(blob);
    } catch (e) {
      setRepairError(e.message);
    } finally {
      setRepairLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* OCR Panel */}
      <Card title="🔍 OCR — Extract Text">
        <FileDropzone
          accept={{ "application/pdf": [".pdf"] }}
          files={ocrFile ? [ocrFile] : []}
          onChange={(f) => { setOcrFile(f); setOcrText(null); setOcrError(null); }}
          label="Drag & drop scanned PDF here"
        />
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="eng">English</option>
            <option value="hin">Hindi</option>
            <option value="eng+hin">English + Hindi</option>
          </select>
        </div>
        {ocrFile && (
          <Button onClick={handleOCR} loading={ocrLoading}>
            Extract Text
          </Button>
        )}
        {ocrText && (
          <>
            <textarea
              readOnly
              value={ocrText}
              rows={8}
              className="mt-4 w-full border border-gray-200 rounded-lg p-3 text-xs text-gray-700 resize-none bg-gray-50 font-mono"
            />
            <ResultBar
              blob={ocrText}
              filename="extracted.txt"
              label="Text extracted — review above, then download."
              mimeType="text/plain"
            />
          </>
        )}
        {ocrError && <Alert type="error">{ocrError}</Alert>}
      </Card>

      {/* Repair Panel */}
      <Card title="🔧 Repair PDF">
        <FileDropzone
          accept={{ "application/pdf": [".pdf"] }}
          files={repairFile ? [repairFile] : []}
          onChange={(f) => { setRepairFile(f); setRepairBlob(null); setRepairError(null); }}
          label="Drag & drop a broken or corrupt PDF here"
        />
        {repairFile && (
          <Button onClick={handleRepair} loading={repairLoading}>
            Fix PDF Structure
          </Button>
        )}
        <ResultBar
          blob={repairBlob}
          filename="repaired.pdf"
          label="PDF repaired — preview opened on the right."
        />
        {repairError && <Alert type="error">{repairError}</Alert>}
      </Card>
    </div>
  );
}
