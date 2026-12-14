import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type ChatBubbleProps = { from: "user" | "assistant"; children: React.ReactNode; pending?: boolean };

export function ChatBubble({ from, children, pending }: ChatBubbleProps) {
  const mine = from === "user";
  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      <Avatar name={mine ? "You" : "Assistant"} />
      <div
        aria-busy={pending || undefined}
        className={cn(
          "max-w-[85%] rounded-xl border px-4 py-2.5 text-sm md:max-w-prose",
          mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-surface",
         
        )}
      >
        {children}
      </div>
    </div>
  );
}
