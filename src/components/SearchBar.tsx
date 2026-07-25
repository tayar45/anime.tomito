import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function SearchBar({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    navigate({ to: "/search", search: { q: query, page: 1, type: "", status: "" } });
  };

  return (
    <form onSubmit={submit} className={`flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-1.5 backdrop-blur ${className}`}>
      <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("search.placeholder")}
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
    </form>
  );
}
