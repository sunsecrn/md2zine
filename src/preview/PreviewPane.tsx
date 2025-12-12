import { useEffect, useState } from "react";
import { renderDocument } from "../core/render/render";
import { useDocStore } from "../state/store";
import { downloadText } from "../utils/download";

export default function PreviewPane() {
  const source = useDocStore((s) => s.source);
  const settings = useDocStore((s) => s.settings);
  const updateSettings = useDocStore((s) => s.updateSettings);
  const resetAll = useDocStore((s) => s.resetAll);

  const [rendered, setRendered] = useState("");

  useEffect(() => {
    let cancelled = false;
    renderDocument(source, settings).then((output) => {
      if (!cancelled) setRendered(output);
    });
    return () => {
      cancelled = true;
    };
  }, [source, settings]);

  const onExport = () => {
    downloadText("md2zine.txt", rendered);
  };

  return (
    <>
      <div className="pane-header">
        <div className="pane-title">Preview</div>
        <div className="meta">w {settings.columnWidth}</div>
      </div>
      <div className="preview-container">
        <div className="preview-output">
          <pre>{rendered}</pre>
        </div>
      </div>
    </>
  );
}
