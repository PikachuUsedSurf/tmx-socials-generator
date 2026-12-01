// While a view's data loads: the final layout, each value a flat grey bar at its real size, no shimmer.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="tc-title-row">
        <div style={{ display: "grid", gap: 8 }}>
          <span className="tc-skel" style={{ width: 240, height: 24 }} />
          <span className="tc-skel" style={{ width: 340, height: 14 }} />
        </div>
      </div>
      <div className="tc-row-3">
        <div className="tc-card tc-span-2" style={{ minHeight: 340 }}>
          <span className="tc-skel" style={{ width: 160, height: 18 }} />
        </div>
        <div className="tc-card" style={{ minHeight: 340 }}>
          <span className="tc-skel" style={{ width: 140, height: 18 }} />
        </div>
      </div>
      <div className="tc-row-3">
        <div className="tc-card tc-span-2" style={{ minHeight: 240 }}>
          <span className="tc-skel" style={{ width: 120, height: 18 }} />
        </div>
        <div className="tc-card" style={{ minHeight: 240 }}>
          <span className="tc-skel" style={{ width: 100, height: 18 }} />
        </div>
      </div>
    </div>
  );
}
