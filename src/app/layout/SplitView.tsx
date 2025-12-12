import { ReactNode, useEffect, useRef, useState } from "react";

type SplitViewProps = {
  left: ReactNode;
  right: ReactNode;
};

export default function SplitView({ left, right }: SplitViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftPercent, setLeftPercent] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [isStacked, setIsStacked] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 1100 : false,
  );

  useEffect(() => {
    const handleResize = () => {
      setIsStacked(window.innerWidth <= 1100);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const offset = e.clientX - rect.left;
      const percent = (offset / rect.width) * 100;
      const clamped = Math.min(80, Math.max(20, percent));
      setLeftPercent(clamped);
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging]);

  const gridTemplateColumns = isStacked
    ? "1fr"
    : `minmax(0, ${leftPercent}%) 8px minmax(0, ${Math.max(0, 100 - leftPercent)}%)`;

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLeftPercent(50);
  };

  return (
    <div className="app" ref={containerRef} style={{ gridTemplateColumns }}>
      <div className="pane">{left}</div>
      {!isStacked && (
        <div
          className="split-divider"
          role="separator"
          aria-orientation="vertical"
          onMouseDown={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
        >
          <button className="split-reset" onClick={handleReset} onMouseDown={(e) => e.stopPropagation()}>
            R
          </button>
          <span className="split-knob" />
        </div>
      )}
      <div className="pane">{right}</div>
    </div>
  );
}
