export const nb = {
  app: {
    viewport:
      "w-full h-[100dvh] max-h-[100dvh] overflow-hidden shrink-0 relative flex flex-col bg-[var(--nb-background)] text-[var(--nb-text-primary)]",
    screen:
      "relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[var(--nb-background)] font-[var(--nb-font-family)] text-[var(--nb-text-primary)]",
    contentWell:
      "mx-auto flex w-full min-h-0 flex-1 flex-col gap-5 overflow-hidden px-4 py-4",
    innerStack:
      "flex min-h-0 flex-col gap-5 overflow-hidden",
  },

  card: {
    base:
      "rounded-none border-b border-[#D8CEC7]/30 bg-transparent py-4 text-[var(--nb-charcoal)] shadow-none",
    surface:
      "rounded-none border-b border-[#D8CEC7]/30 bg-transparent py-4 text-[var(--nb-charcoal)] shadow-none",
    standard:
      "rounded-none border-b border-[#D8CEC7]/30 bg-transparent py-4 text-[var(--nb-charcoal)] shadow-none",
    compact:
      "rounded-none border-b border-[#D8CEC7]/30 bg-transparent py-2.5 text-[var(--nb-charcoal)] shadow-none",
    selected:
      "scale-[1.01] font-bold text-[var(--nb-rose-gold)]",
  },

  button: {
    primary:
      "h-[52px] rounded-full bg-dynamic-pink border border-white/25 px-6 py-3.5 text-[16px] font-syne font-bold leading-none text-white shadow-primary-btn active:scale-[0.98] transition-all flex items-center justify-center gap-2",
    secondary:
      "h-[52px] rounded-full bg-white border border-black/[0.015] px-6 py-3.5 text-[16px] font-syne font-bold leading-none text-[var(--nb-charcoal)] shadow-[0_8px_20px_-6px_rgba(44,44,42,0.04)] active:scale-[0.98] transition-all duration-200 select-none flex items-center justify-center gap-2",
    ghost:
      "h-[52px] rounded-full bg-transparent px-6 py-3.5 text-[16px] font-syne font-bold leading-none text-[var(--nb-text-primary)] transition-all flex items-center justify-center gap-2",
    disabled:
      "h-[52px] rounded-full bg-white/40 border border-black/[0.01] px-6 py-3.5 text-[16px] font-syne font-bold leading-none text-[var(--nb-charcoal)]/30 shadow-none cursor-not-allowed opacity-50 flex items-center justify-center gap-2",
    icon:
      "grid h-[52px] w-[52px] place-items-center rounded-full bg-white border border-black/[0.015] text-[var(--nb-charcoal)] shadow-[0_8px_20px_-6px_rgba(44,44,42,0.04)] transition-all",
  },

  input: {
    field:
      "h-[50px] w-full rounded-full border border-black/[0.015] bg-white px-5 py-3.5 text-sm font-bold leading-none text-[var(--nb-charcoal)] placeholder:text-[var(--nb-charcoal)]/40 focus:outline-none shadow-[0_6px_16px_rgba(44,44,42,0.02)] transition-all",
    textarea:
      "w-full rounded-[24px] border border-black/[0.015] bg-white p-5 text-sm font-semibold leading-relaxed text-[var(--nb-charcoal)] placeholder:text-[var(--nb-charcoal)]/40 focus:outline-none shadow-[0_6px_16px_rgba(44,44,42,0.02)] transition-all",
    search:
      "h-[50px] w-full rounded-full border border-black/[0.015] bg-white px-5 py-3.5 text-sm font-bold leading-none text-[var(--nb-charcoal)] placeholder:text-[var(--nb-charcoal)]/40 focus:outline-none shadow-[0_6px_16px_rgba(44,44,42,0.02)] transition-all",
  },

  chip: {
    active:
      "min-h-[44px] rounded-[var(--nb-radius-chip)] border border-[var(--nb-primary)] bg-[var(--nb-primary)] px-4 py-2 text-[14px] font-semibold leading-none text-[var(--nb-background)]",
    inactive:
      "min-h-[44px] rounded-[var(--nb-radius-chip)] border border-[var(--nb-secondary-18)] bg-[var(--nb-surface-48)] px-4 py-2 text-[14px] font-semibold leading-none text-[var(--nb-text-primary)]",
  },

  dock: {
    base:
      "mx-auto flex h-[70px] w-full max-w-[388px] items-center justify-between rounded-[25px] border border-[var(--nb-glass-edge)] bg-[var(--nb-surface-72)] px-[10px] py-[10px] shadow-[var(--nb-shadow-card)] [backdrop-filter:var(--nb-blur-glass)]",
    iconBox:
      "grid h-[60px] w-[60px] place-items-center rounded-[var(--nb-radius-pill)] text-[var(--nb-text-primary)]",
    plus:
      "grid h-[60px] w-[60px] place-items-center rounded-[var(--nb-radius-pill)] bg-[var(--nb-primary)] text-[var(--nb-background)] shadow-[var(--nb-shadow-soft)]",
  },

  type: {
    title48:
      "text-[48px] font-bold leading-none tracking-[-0.03em] text-[var(--nb-text-primary)]",
    label36:
      "text-[36px] font-bold leading-none tracking-[-0.02em] text-[var(--nb-text-primary)]",
    body30:
      "text-[30px] font-normal leading-none tracking-[-0.02em] text-[var(--nb-text-primary)]",
    cardTitle:
      "text-[20px] font-semibold leading-none text-[var(--nb-text-primary)]",
    body18:
      "text-[18px] font-normal leading-none text-[var(--nb-text-primary)]",
    search16:
      "text-[16px] font-semibold leading-none text-[var(--nb-text-primary)]",
    meta14:
      "text-[14px] font-normal leading-none text-[var(--nb-text-muted)]",
    small12:
      "text-[12px] font-normal leading-none text-[var(--nb-text-faint)]",
  },
} as const;
