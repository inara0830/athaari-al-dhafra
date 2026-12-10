export default function AppLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-turquoise text-sand shadow-[0_10px_24px_-14px_rgba(14,75,71,0.9)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M12 20c0-4.2 0-7 0-9.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 12.5c-3.6 0-5.6-2.2-5.8-5.6 3.6-.3 5.6 1.9 5.8 5.6Z" fill="currentColor" opacity="0.9" />
          <path d="M12 15c3.2 0 5.1-1.9 5.3-4.9-3.2-.3-5.1 1.6-5.3 4.9Z" fill="currentColor" opacity="0.65" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[22px] font-semibold tracking-tight text-ink">Athari</span>
          <span className="font-arabic text-[13px] tracking-wide text-muted-foreground">أثري</span>
        </span>
      )}
    </div>
  );
}