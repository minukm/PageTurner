export function TemplateFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`safe-pb border-t border-app-border bg-app-surface py-4 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-1 px-4 text-center text-[11px] text-app-muted sm:max-w-4xl sm:flex-row sm:justify-between sm:text-xs lg:max-w-7xl lg:px-6">
        <span>Read-next companion</span>
        <span>© {new Date().getFullYear()} PageTurner</span>
      </div>
    </footer>
  );
}