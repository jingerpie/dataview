"use client";

import type { PaginationContext } from "@jingerpie/dataview-core";
import { InfiniteScrollPagination } from "@/registry/base-nova/components/dataview/pagination/infinite-scroll-pagination";
import { LoadMorePagination } from "@/registry/base-nova/components/dataview/pagination/load-more-pagination";
import { PagePagination } from "@/registry/base-nova/components/dataview/pagination/page-pagination";

/**
 * Pagination mode for view components.
 * - "page": Classic prev/next pagination with "Showing X-Y"
 * - "loadMore": "Load more" button that appends items
 * - "infiniteScroll": Automatic loading when scrolling near bottom
 * - undefined: No pagination UI
 */
export type PaginationMode = "page" | "loadMore" | "infiniteScroll";

interface PaginationProps {
  /** Additional class names, forwarded to the rendered pagination */
  className?: string;
  context: PaginationContext | undefined;
  mode: PaginationMode | undefined;
}

/**
 * Renders the appropriate pagination component based on mode.
 * Used internally by view components (TableView, ListView, GalleryView, BoardView).
 */
export function Pagination({
  className,
  mode,
  context,
}: PaginationProps): React.ReactNode {
  if (!(mode && context)) {
    return null;
  }

  switch (mode) {
    case "page":
      return <PagePagination {...context} className={className} />;
    case "loadMore":
      return <LoadMorePagination {...context} className={className} />;
    case "infiniteScroll":
      return <InfiniteScrollPagination {...context} className={className} />;
    default:
      return null;
  }
}
