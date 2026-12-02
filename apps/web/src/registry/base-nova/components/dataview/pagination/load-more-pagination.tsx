"use client";

import type { PaginationContext } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { ArrowDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type LoadMorePaginationProps = Partial<PaginationContext> & {
  /** Additional class names */
  className?: string;
};

/**
 * LoadMorePagination component for load-more pagination.
 * Shows "Load More" button that triggers loading the next page.
 * Data is appended to existing items (not replaced).
 */
export function LoadMorePagination({
  className,
  hasNext = false,
  onNext,
  isFetchingNextPage = false,
  error,
}: LoadMorePaginationProps) {
  const labels = useDataViewLabels();

  // Don't show if no more items or no callback
  if (!(hasNext && onNext)) {
    return null;
  }

  return (
    <div
      className={cn("flex flex-col items-center gap-2 px-2 py-3", className)}
      data-slot="dataview-load-more-pagination"
    >
      {error && (
        <p className="text-destructive text-sm">{labels.failedToLoadMore}</p>
      )}
      <Button
        className="gap-2 font-normal text-muted-foreground hover:text-foreground"
        disabled={isFetchingNextPage}
        onClick={onNext}
        variant="ghost"
      >
        {isFetchingNextPage ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {labels.loading}
          </>
        ) : (
          <>
            <ArrowDown className="h-4 w-4" />
            {labels.loadMore}
          </>
        )}
      </Button>
    </div>
  );
}
