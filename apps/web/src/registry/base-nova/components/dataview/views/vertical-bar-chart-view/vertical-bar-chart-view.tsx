"use client";

import type {
  DataViewProperty,
  VerticalBarChartConfig,
} from "@jingerpie/dataview-core";
import {
  useChartTransform,
  useChartViewContext,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/registry/base-nova/components/dataview/views/empty-state";
import { VerticalBarChartInner } from "@/registry/base-nova/components/dataview/views/vertical-bar-chart-view/vertical-bar-chart";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import {
  getChartColors,
  getChartHeight,
} from "@/registry/base-nova/lib/dataview/chart-colors";

export interface VerticalBarChartViewProps<
  TData,
  TProperties extends readonly DataViewProperty<TData>[],
> {
  className?: string;
  config: VerticalBarChartConfig<TData, TProperties>;
}

export function VerticalBarChartView<
  TData,
  TProperties extends readonly DataViewProperty<TData>[],
>({ className, config }: VerticalBarChartViewProps<TData, TProperties>) {
  const { data, properties } = useChartViewContext<TData, TProperties>();

  const { chartData, groupKeys, xAxisLabel, yAxisLabel, validationError } =
    useChartTransform(data, properties, "verticalBar", config);

  const height = getChartHeight(config.style.height);
  const colors = getChartColors(
    config.style.color,
    groupKeys.length > 0 ? groupKeys.length : chartData.length
  );

  const labels = useDataViewLabels();

  // Error state
  if (validationError) {
    return (
      <div
        className={cn(
          "cn-dataview-error flex flex-col items-center justify-center border border-destructive/50 bg-destructive/5 p-8",
          className
        )}
        data-slot="dataview-error"
      >
        <IconPlaceholder
          className="mb-4 h-12 w-12 text-destructive"
          hugeicons="AlertCircleIcon"
          lucide="CircleAlertIcon"
          phosphor="WarningCircleIcon"
          remixicon="RiErrorWarningLine"
          tabler="IconAlertCircle"
        />
        <p className="font-medium text-destructive">
          {labels.invalidChartConfig}
        </p>
        <p className="mt-2 text-muted-foreground text-sm">{validationError}</p>
      </div>
    );
  }

  if (data.length === 0 || chartData.length === 0) {
    return <EmptyState className={className} />;
  }

  return (
    <div
      className={cn("flex flex-col gap-4", className)}
      data-slot="dataview-vertical-bar-chart-view"
    >
      {config.style.caption && (
        <h3 className="font-semibold text-foreground text-lg">
          {config.style.caption}
        </h3>
      )}

      <div
        className="cn-dataview-panel border bg-card"
        data-slot="dataview-chart-panel"
      >
        <VerticalBarChartInner
          axisName={config.style.axisName}
          colorScheme={config.style.color}
          colors={colors}
          data={chartData}
          dataLabels={config.style.dataLabels}
          gridLine={config.style.gridLine}
          groupKeys={groupKeys}
          height={height}
          showLegend={config.style.showLegend}
          xAxisLabel={xAxisLabel}
          yAxisLabel={yAxisLabel}
          yAxisRange={config.yAxis?.range}
        />
      </div>
    </div>
  );
}

// biome-ignore lint/performance/noBarrelFile: Re-exporting chart inner component
export { VerticalBarChartInner } from "@/registry/base-nova/components/dataview/views/vertical-bar-chart-view/vertical-bar-chart";
