const SPIKE_GOLD = (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden>
    <path d="M2 34 L20 2 L38 34 Z" fill="rgba(255,210,63,.09)" stroke="rgba(255,210,63,.32)" strokeWidth="2" />
  </svg>
);

const SPIKE_CYAN = (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden>
    <path d="M2 34 L20 2 L38 34 Z" fill="rgba(69,216,255,.07)" stroke="rgba(69,216,255,.28)" strokeWidth="2" />
  </svg>
);

function Floaty({
  className,
  rot = 0,
  dur = 7,
  delay = 0,
  spin = false,
  children,
}: {
  className: string;
  rot?: number;
  dur?: number;
  delay?: number;
  spin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`absolute ${spin ? "anim-spin-slow" : "anim-floaty"} ${className}`}
      style={
        {
          "--rot": `${rot}deg`,
          animationDuration: `${dur}s`,
          animationDelay: `${delay}s`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Fixed ambient layer: grid, glows, and floating GD debris. */
export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="bg-grid absolute inset-0" />

      {/* soft corner glows */}
      <div
        className="absolute -top-40 right-[-10%] h-[560px] w-[720px]"
        style={{ background: "radial-gradient(closest-side, rgba(69,216,255,.08), transparent)" }}
      />
      <div
        className="absolute top-[30%] left-[-12%] h-[520px] w-[620px]"
        style={{ background: "radial-gradient(closest-side, rgba(255,210,63,.06), transparent)" }}
      />

      {/* floating debris */}
      <Floaty className="left-[5%] top-[16%] h-14 w-14 hidden sm:block" rot={12} dur={8}>
        <div className="h-full w-full rounded-lg border-2 border-cyanx/25 bg-cyanx/[0.05]" />
      </Floaty>
      <Floaty className="left-[3%] top-[58%] h-9 w-9 hidden sm:block" rot={-10} dur={6.5} delay={1.2}>
        <div className="h-full w-full rounded-md border-2 border-violetx/30 bg-violetx/[0.06]" />
      </Floaty>
      <Floaty className="right-[7%] top-[20%] h-16 w-16 hidden md:block" rot={-14} dur={9} delay={0.4}>
        {SPIKE_GOLD}
      </Floaty>
      <Floaty className="left-[10%] bottom-[26%] h-10 w-10 hidden md:block" rot={18} dur={7.5} delay={2}>
        {SPIKE_CYAN}
      </Floaty>
      <Floaty className="right-[4%] bottom-[16%] h-24 w-24 hidden lg:block" dur={11} delay={0.8}>
        <div className="h-full w-full rounded-full border-2 border-gold-400/15" />
      </Floaty>
      <Floaty className="right-[15%] top-[64%] h-6 w-6 hidden sm:block" rot={24} dur={6} delay={0.6}>
        <div className="h-full w-full rounded border-2 border-mint/25 bg-mint/[0.06]" />
      </Floaty>
      <Floaty className="left-[44%] top-[40%] h-44 w-44 hidden lg:block" rot={8} spin>
        <div className="h-full w-full rounded-2xl border-2 border-night-500/50 bg-night-700/20" />
      </Floaty>
    </div>
  );
}
