import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface PaginationNavProps {
  page: number;
  totalPages: number;
}

export function PaginationNav({ page, totalPages }: PaginationNavProps) {
  if (totalPages <= 1) return null;

  const go = (p: number) => {
    const params = new URLSearchParams(window.location.search);
    if (p > 1) params.set("page", String(p));
    else params.delete("page");
    const qs = params.toString();
    const url = window.location.pathname + (qs ? `?${qs}` : "");
    window.history.pushState(null, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const pages: (number | "ellipsis")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "ellipsis") {
      pages.push("ellipsis");
    }
  }

  return (
    <Pagination className="mt-8">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={(e) => { e.preventDefault(); if (page > 1) go(page - 1); }}
            className={page <= 1 ? "pointer-events-none opacity-40" : "cursor-pointer"}
          />
        </PaginationItem>

        {pages.map((p, i) =>
          p === "ellipsis" ? (
            <PaginationItem key={`e-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <button
                onClick={() => go(p)}
                className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition h-9 w-9 ${
                  p === page
                    ? "border border-border bg-foreground text-background"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted"
                }`}
              >
                {p}
              </button>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          <PaginationNext
            onClick={(e) => { e.preventDefault(); if (page < totalPages) go(page + 1); }}
            className={page >= totalPages ? "pointer-events-none opacity-40" : "cursor-pointer"}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}