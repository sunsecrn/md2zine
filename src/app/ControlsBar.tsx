import { Settings } from "../core/types";
import { useDocStore } from "../state/store";
import { downloadText } from "../utils/download";
import { useEffect, useMemo, useState } from "react";
import { renderDocument } from "../core/render/render";
import { fontOptions } from "../core/render/fonts";

const widthPresets = [32, 40, 60, 80];

export default function ControlsBar() {
  const settings = useDocStore((s) => s.settings);
  const updateSettings = useDocStore((s) => s.updateSettings);
  const resetAll = useDocStore((s) => s.resetAll);
  const source = useDocStore((s) => s.source);
  const [rendered, setRendered] = useState("");
  const [cheatOutputs, setCheatOutputs] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    renderDocument(source, settings).then((output) => {
      if (!cancelled) setRendered(output);
    });
    return () => {
      cancelled = true;
    };
  }, [source, settings]);

  const examples = useMemo(
    () => [
      `:::center-quote
Centered quote here.
:::`,
      `:::ascii-text font=Bracket Your Title`,
      `:::ascii-text font=Slant align=right ascii art here`,
    ],
    [],
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all(examples.map((code) => renderDocument(code, settings))).then((outs) => {
      if (!cancelled) setCheatOutputs(outs);
    });
    return () => {
      cancelled = true;
    };
  }, [examples, settings]);

  const handleNumber = (key: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (Number.isNaN(value)) return;
    updateSettings({ [key]: value } as Partial<Settings>);
  };

  const onExport = () => downloadText("md2zine.txt", rendered);

  const [showHelp, setShowHelp] = useState(false);

  const simpleFonts = useMemo(
    () =>
      fontOptions.filter(
        (f) => f.includes("-") || ["Bracket", "Paren", "Bars", "Underline", "Equals"].includes(f),
      ),
    [],
  );
  const figletFonts = useMemo(
    () => fontOptions.filter((f) => !simpleFonts.includes(f)),
    [simpleFonts],
  );

  return (
    <div className="controls-bar">
      <div className="toolbar-group">
        <label>
          Width
          <input
            type="number"
            min={20}
            max={120}
            value={settings.columnWidth}
            onChange={handleNumber("columnWidth")}
          />
        </label>
        {widthPresets.map((preset) => (
          <button
            className="width-preset"
            data-width={preset}
            key={preset}
            onClick={() => updateSettings({ columnWidth: preset })}
          >
            {preset}
          </button>
        ))}
      </div>
      <div className="toolbar-group">
        <label>
          Gutter
          <input
            type="number"
            min={2}
            max={10}
            value={settings.gutter}
            onChange={handleNumber("gutter")}
          />
        </label>
      </div>
      <div className="toolbar-group">
        <label>
          H1 font
          <select
            value={settings.h1Font}
            onChange={(e) => updateSettings({ h1Font: e.target.value })}
          >
            {fontOptions.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </label>
        <label>
          H2 font
          <select
            value={settings.h2Font}
            onChange={(e) => updateSettings({ h2Font: e.target.value })}
          >
            {fontOptions.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </label>
        <label>
          H3 font
          <select
            value={settings.h3Font}
            onChange={(e) => updateSettings({ h3Font: e.target.value })}
          >
            {fontOptions.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="toolbar-group">
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.justify}
            onChange={(e) => updateSettings({ justify: e.target.checked })}
          />
          Justify
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.asciiTitle}
            onChange={(e) => updateSettings({ asciiTitle: e.target.checked })}
          />
          ASCII title
        </label>
      </div>
      <div className="toolbar-group">
        <button onClick={onExport}>Export .txt</button>
        <button onClick={resetAll}>Reset</button>
        <button className="icon-button" aria-label="Help" title="Help" onClick={() => setShowHelp(true)}>
          ?
        </button>
      </div>
      {showHelp && (
        <div className="modal-overlay" onClick={() => setShowHelp(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="pane-title">Cheat sheet</div>
              <button className="modal-close" onClick={() => setShowHelp(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="cheat-block">
                <code>
{`:::center-quote
Centered quote here.
:::`}
                </code>
                <pre>{cheatOutputs[0] ?? ""}</pre>
              </div>

              <div className="cheat-block">
                <code>{`:::ascii-text font=Bracket Your Title`}</code>
                <pre>{cheatOutputs[1] ?? ""}</pre>
              </div>

              <div className="cheat-block">
                <code>{`:::ascii-text font=Slant align=right ascii art here`}</code>
                <pre>{cheatOutputs[2] ?? ""}</pre>
              </div>

              <p>Simple styles:</p>
              <div className="font-list">{simpleFonts.join(", ")}</div>
              <p>Figlet fonts (bundled/loaded):</p>
              <div className="font-list">{figletFonts.join(", ")}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
