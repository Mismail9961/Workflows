import Link from "next/link";
import type { ChatSummary } from "@/lib/builder/store";

export function RecentChats({ chats }: { chats: ChatSummary[] }) {
  if (chats.length === 0) return null;
  return (
    <nav aria-label="Unfinished conversations" className="space-y-2">
      <h2 className="text-sm font-medium">Continue where you left off</h2>
      <ul className="divide-y rounded-lg border">
        {chats.map((c) => (
          <li key={c.id}>
            <Link href={`/create?chat=${c.id}`} className="block min-h-touch px-4 py-3 text-sm hover:bg-surface">
              <span className="line-clamp-2 break-words">{c.text}</span>
              <span className="text-xs text-muted-foreground">{c.when}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
