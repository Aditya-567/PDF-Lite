import { useState } from "react";
import { Card, Alert, FileDropzone, Button, ModeToggle, ResultBar } from "./shared";
import { lockPDF, unlockPDF } from "../api";
import useStore from "../store";

export default function SecurityTool() {
  const [mode, setMode] = useState("lock");
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { blob, filename }
  const [error, setError] = useState(null);
  const openPreview = useStore((s) => s.openPreview);

  const switchMode = (m) => {
    setMode(m);
    setResult(null);
    setError(null);
    setPassword("");
  };

  const handle = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const filename = mode === "lock" ? "locked.pdf" : "unlocked.pdf";
      const blob =
        mode === "lock"
          ? await lockPDF(file, password)
          : await unlockPDF(file, password);
      openPreview(blob, filename);
      setResult({ blob, filename });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="PDF Password Security">
      <ModeToggle
        options={[
          ["lock", "🔒 Lock — Add Password"],
          ["unlock", "🔓 Unlock — Remove Password"],
        ]}
        value={mode}
        onChange={switchMode}
      />
      <FileDropzone
        accept={{ "application/pdf": [".pdf"] }}
        files={file ? [file] : []}
        onChange={(f) => { setFile(f); setResult(null); setError(null); }}
        label="Drag & drop a PDF here, or click to select"
      />
      {file && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {mode === "lock" ? "Set Password" : "Enter Existing Password"}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password…"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}
      {file && password && (
        <Button onClick={handle} loading={loading}>
          {mode === "lock" ? "Lock PDF" : "Unlock PDF"}
        </Button>
      )}
      <ResultBar
        blob={result?.blob}
        filename={result?.filename}
        label={`PDF ${mode === "lock" ? "locked" : "unlocked"} — preview opened on the right.`}
      />
      {error && <Alert type="error">{error}</Alert>}
    </Card>
  );
}
