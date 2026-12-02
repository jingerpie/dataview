"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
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
          <IconPlaceholder
            className="size-4 animate-spin"
            hugeicons="Loading03Icon"
            lucide="LoaderCircleIcon"
            phosphor="CircleNotchIcon"
            remixicon="RiLoader2Line"
            tabler="IconLoader2"
          />
          <span className="text-sm">{labels.loadingMoreGroups}</span>
        </div>
      )}
    </div>
  );
}
