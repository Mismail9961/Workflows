const ITEMS = ["Gmail", "Slack", "Google Sheets", "Webhooks", "Schedules", "HTTP requests", "AI steps", "Approvals", "If / else", "Transforms"];

/** Scrolling strip of what automations can use. The second copy makes the loop seamless and is hidden from screen readers. */
export function WorksWith() {
  return (
    <section aria-label="Works with" className="overflow-hidden border-y py-7">
      <div className="flex w-max animate-marquee gap-16 text-lg font-medium tracking-tight text-subtle-foreground">
        {ITEMS.map((i) => <span key={i}>{i}</span>)}
        {ITEMS.map((i) => <span key={`${i}-copy`} aria-hidden>{i}</span>)}
      </div>
    </section>
  );
}
