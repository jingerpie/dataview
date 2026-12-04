"use client";

import {
  LIMIT_OPTIONS,
  type PaginationContext,
  validateLimit,
} from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@sparkyidea/ui/components/select";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

type PagePaginationProps = Partial<PaginationContext> & {
  /** Additional class names */
  className?: string;
};

/**
 * PagePagination component with cursor-based navigation
 * Uses Previous/Next buttons instead of page numbers
 */
export function PagePagination({
  className,
  hasNext = false,
  hasPrev = false,
  onNext,
  onPrev,
  limit = 25,
  onLimitChange,
  isFetching = false,
  displayStart,
  displayEnd,
}: PagePaginationProps) {
  const [isSticky, setIsSticky] = useState(false);
  const labels = useDataViewLabels();
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // When sentinel is not visible, the pagination is stuck
        setIsSticky(entry ? !entry.isIntersecting : false);
      },
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  if (!(onNext || onPrev)) {
    return null;
  }

  return (
    <>
      <div
        className={cn(
          "sticky bottom-0 z-10 flex items-center justify-between gap-6 bg-background px-2 py-3",
          isSticky && "border-t",
          className
        )}
        data-slot="dataview-pagination"
      >
        <div className="flex items-center gap-3">
          <nav
            aria-label={labels.pagination}
            className="flex w-auto items-center gap-1"
          >
            <Button
              aria-label={labels.previousPage}
              disabled={!hasPrev || isFetching}
              onClick={onPrev}
              size="icon"
              variant="outline"
            >
              <IconPlaceholder
                className="size-4"
                hugeicons="ArrowLeft01Icon"
                lucide="ChevronLeftIcon"
                phosphor="CaretLeftIcon"
                remixicon="RiArrowLeftSLine"
                tabler="IconChevronLeft"
              />
            </Button>
            <Button
              aria-label={labels.nextPage}
              disabled={!hasNext || isFetching}
              onClick={onNext}
              size="icon"
              variant="outline"
            >
              <IconPlaceholder
                className="size-4"
                hugeicons="ArrowRight01Icon"
                lucide="ChevronRightIcon"
                phosphor="CaretRightIcon"
                remixicon="RiArrowRightSLine"
                tabler="IconChevronRight"
              />
            </Button>
          </nav>
          {displayStart !== undefined && displayEnd !== undefined && (
            <div className="text-muted-foreground text-sm">
              {displayEnd > 0 ? (
                <>
                  {displayStart}-{displayEnd}
                </>
              ) : (
                labels.noItems
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-sm">
            {labels.rowsPerPage}
          </span>
          <Select
            onValueChange={(value) =>
              onLimitChange?.(validateLimit(Number(value), limit))
            }
            value={String(limit)}
          >
            <SelectTrigger className="h-8 w-18">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LIMIT_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      {/* Sentinel: when this is out of view, pagination is stuck to bottom */}
      <div className="-mt-4" ref={sentinelRef} />
    </>
  );
}
