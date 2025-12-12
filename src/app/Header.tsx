import { useEffect, useState } from "react";
import figlet from "figlet";
import { ensureFigletFont } from "../core/render/fonts";

export default function Header() {
  const [logo, setLogo] = useState("md2zine");

  useEffect(() => {
    let cancelled = false;
    ensureFigletFont("Poison")
      .then((font) => {
        const rendered = figlet.textSync("md2zine", {
          font,
          horizontalLayout: "default",
          verticalLayout: "default",
          whitespaceBreak: true,
        });
        if (!cancelled) setLogo(rendered);
      })
      .catch(() => {
        if (!cancelled) setLogo("md2zine");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="app-header">
      <div className="logo-block">
        <pre>{logo}</pre>
        <span className="logo-signature">by sunsec</span>
      </div>
    </header>
  );
}
