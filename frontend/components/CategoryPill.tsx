import Link from "next/link";
import { cn, CATEGORY_COLORS } from "@/lib/utils";
import type { CategoryTag } from "@/types";

interface CategoryPillProps {
  tag: CategoryTag;
  size?: "sm" | "md";
  asLink?: boolean;
  onClick?: () => void;
  active?: boolean;
}

export function CategoryPill({
  tag,
  size = "md",
  asLink = false,
  onClick,
  active = false,
}: CategoryPillProps) {
  const colorClass = CATEGORY_COLORS[tag] ?? "bg-gray-100 text-gray-700 border-gray-200";

  const classes = cn(
    "inline-flex items-center rounded-full border font-medium transition-colors",
    size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-3 py-1",
    active ? "ring-2 ring-offset-1 ring-brand-400" : "",
    colorClass,
    asLink || onClick ? "cursor-pointer hover:opacity-80" : ""
  );

  if (asLink) {
    return (
      <Link
        href={`/jobs?category=${encodeURIComponent(tag)}`}
        className={classes}
      >
        {tag}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button onClick={onClick} className={classes}>
        {tag}
      </button>
    );
  }

  return <span className={classes}>{tag}</span>;
}
