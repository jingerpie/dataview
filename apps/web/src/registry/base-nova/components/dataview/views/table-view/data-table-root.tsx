import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Bare `<table>` root for DataTable. The stock `Table` wraps the table in its
 * own `overflow-x-auto` container, which would break DataTable's synced
 * horizontal scrolling, so DataTable renders the root itself and uses the
 * stock `TableHeader`/`TableRow`/`TableCell` parts inside it.
 */
function DataTableRoot({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <table
      className={cn("w-full caption-bottom text-sm", className)}
      data-slot="dataview-table"
      {...props}
    />
  );
}

/**
 * Header cell classes that keep DataTable's compact header row and the
 * checkbox column padding regardless of the stock `TableHead` sizing.
 */
const DATA_TABLE_HEAD_CLASS = "h-auto min-h-9 py-2";
const DATA_TABLE_SELECT_CELL_CLASS = "w-0 [&:has([role=checkbox])]:pr-2";

export { DATA_TABLE_HEAD_CLASS, DATA_TABLE_SELECT_CELL_CLASS, DataTableRoot };
