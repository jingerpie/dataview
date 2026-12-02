"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLoadMoreSentinel } from "@/registry/base-nova/hooks/dataview/use-load-more-sentinel";

interface InfiniteScrollGroupsSentinelProps {
  className?: string;
  hasNext?: boolean;
  isFetching?: boolean;
  onLoadMore?: () => void;
}

/** Loads the next page of groups when scrolled into view. */
export function InfiniteScrollGroupsSentinel({
  className,
  hasNext,
  isFetching,
  onLoadMore,
}: InfiniteScrollGroupsSentinelProps) {
  const ref = useLoadMoreSentinel({ hasNext, isFetching, onLoadMore });
  const labels = useDataViewLabels();

  if (!(hasNext || isFetching)) {
    return null;
  }

  return (
    <div
      className={cn("flex items-center justify-center py-4", className)}
      data-slot="dataview-infinite-scroll-groups-sentinel"
      ref={ref}
    >
      {isFetching && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span className="text-sm">{labels.loadingMoreGroups}</span>
        </div>
      )}
    </div>
  );
}
