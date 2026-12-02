"use client";

import type { PaginationContext } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { useIntersectionObserver } from "@/registry/base-nova/hooks/dataview/use-intersection-observer";

type InfiniteScrollPaginationProps = Partial<PaginationContext> & {
  /** Additional class names */
  className?: string;
};

/**
 * InfiniteScrollPagination component for automatic loading.
 * Uses Intersection Observer to detect when user scrolls near the sentinel element.
 * Data is appended to existing items (not replaced).
 */
export function InfiniteScrollPagination({
  className,
  hasNext = false,
  onNext,
  isFetchingNextPage = false,
  error,
}: InfiniteScrollPaginationProps) {
  const labels = useDataViewLabels();
  const { targetRef } = useIntersectionObserver({
    rootMargin: "100px",
    recheckOn: [isFetchingNextPage],
    onVisible: () => {
      if (hasNext && !isFetchingNextPage && onNext) {
        onNext();
      }
    },
  });

  // Don't render if no more items and not loading
  if (!(hasNext || isFetchingNextPage)) {
    return null;
  }

  return (
    <div
      className={cn("flex items-center justify-center py-4", className)}
      data-slot="dataview-infinite-scroll-pagination"
      ref={targetRef}
    >
      {error && (
        <p className="text-destructive text-sm">{labels.failedToLoad}</p>
      )}
      {isFetchingNextPage && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <IconPlaceholder
            className="h-4 w-4 animate-spin"
            hugeicons="Loading03Icon"
            lucide="LoaderCircleIcon"
            phosphor="CircleNotchIcon"
            remixicon="RiLoader2Line"
            tabler="IconLoader2"
          />
          <span className="text-sm">{labels.loading}</span>
        </div>
      )}
    </div>
  );
}
