export type SaveStatus = "saved" | "unsaved" | "saving" | "error" | "conflict";
export type SaveResult = { revision: number } | { conflict: true } | { error: string };
type Save<T> = (value: T, revision: number) => Promise<SaveResult>;

/**
 * Saves shortly after the last change, one save at a time. Each save names the revision it started from,
 * so when someone else saved in between nothing is overwritten: it stops and reports a conflict.
 */
export class Autosaver<T> {
  private latest: T;
  private saved: T;
  private timer?: ReturnType<typeof setTimeout>;
  private running?: Promise<void>;
  status: SaveStatus = "saved";

  constructor(initial: T, private revision: number, private save: Save<T>, private onStatus: (status: SaveStatus) => void, private delay = 800) {
    this.latest = this.saved = initial;
  }

  change(value: T) {
    if (value === this.latest) return;
    this.latest = value;
    if (this.status === "conflict") return;
    this.report(this.running ? "saving" : "unsaved");
    this.schedule(this.delay);
  }

  /** Saves right away: Cmd/Ctrl+S, "Try again" and leaving the page. */
  async flush(): Promise<void> {
    if (this.running) await this.running;
    if (this.status !== "conflict") return this.run();
  }

  /** Waits until everything typed so far is saved. False when that is not possible now. */
  async settle(): Promise<boolean> {
    for (let i = 0; i < 3 && this.latest !== this.saved; i++) await this.flush();
    return this.latest === this.saved;
  }

  /** The version of the draft that is saved now. */
  get savedRevision() { return this.revision; }

  private schedule(delay: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.run(), delay);
  }

  private async run(): Promise<void> {
    clearTimeout(this.timer);
    if (this.running) return;
    if (this.latest === this.saved) return this.report("saved");
    this.running = this.send();
    await this.running;
  }

  private async send(): Promise<void> {
    this.report("saving");
    const value = this.latest;
    const result = await this.save(value, this.revision).catch(() => ({ error: "offline" }));
    this.running = undefined;
    if ("conflict" in result) return this.report("conflict");
    if ("error" in result) return this.report("error");
    this.revision = result.revision;
    this.saved = value;
    if (this.latest === value) return this.report("saved");
    this.report("unsaved");
    this.schedule(this.delay);
  }

  private report(status: SaveStatus) {
    this.status = status;
    this.onStatus(status);
  }
}
