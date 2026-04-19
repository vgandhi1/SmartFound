import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  searchParams: Record<string, string | string[] | undefined>;
}

function buildUrl(
  baseUrl: string,
  searchParams: Record<string, string | string[] | undefined>,
  page: number
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === "page") continue;
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
    } else if (value) {
      params.set(key, value);
    }
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${baseUrl}?${qs}` : baseUrl;
}

export function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (
      (i === currentPage - 2 && currentPage > 3) ||
      (i === currentPage + 2 && currentPage < totalPages - 2)
    ) {
      pages.push("...");
    }
  }

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <Link
        href={buildUrl(baseUrl, searchParams, currentPage - 1)}
        aria-disabled={currentPage === 1}
        className={cn(
          "inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg border transition-colors",
          currentPage === 1
            ? "pointer-events-none opacity-40"
            : "hover:bg-slate-50"
        )}
      >
        <ChevronLeft size={14} /> Prev
      </Link>

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="px-3 py-2 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildUrl(baseUrl, searchParams, p)}
            className={cn(
              "inline-flex items-center justify-center w-9 h-9 text-sm rounded-lg border transition-colors",
              p === currentPage
                ? "bg-brand-600 text-white border-brand-600"
                : "hover:bg-slate-50"
            )}
          >
            {p}
          </Link>
        )
      )}

      <Link
        href={buildUrl(baseUrl, searchParams, currentPage + 1)}
        aria-disabled={currentPage === totalPages}
        className={cn(
          "inline-flex items-center gap-1 px-3 py-2 text-sm rounded-lg border transition-colors",
          currentPage === totalPages
            ? "pointer-events-none opacity-40"
            : "hover:bg-slate-50"
        )}
      >
        Next <ChevronRight size={14} />
      </Link>
    </nav>
  );
}
