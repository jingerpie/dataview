import type { IconComponent, PropertyType } from "@jingerpie/dataview-core";
import type { ComponentType } from "react";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

/** Props of the icons in this file; any icon library accepts them. */
interface DataViewIconProps {
  className?: string;
  "data-slot"?: string;
}

/** An icon component from any icon library. */
type DataViewIcon = ComponentType<DataViewIconProps>;

// Each icon is a component around one icon placeholder element, which
// `shadcn add` rewrites to the icon library in components.json. Placeholders
// only work as JSX elements, so the map below holds components, not icons.

function TextPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="TextFontIcon"
      lucide="ALargeSmallIcon"
      phosphor="TextAaIcon"
      remixicon="RiFontSize"
      tabler="IconLetterCase"
      {...props}
    />
  );
}

function NumberPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="HashtagIcon"
      lucide="HashIcon"
      phosphor="HashIcon"
      remixicon="RiHashtag"
      tabler="IconHash"
      {...props}
    />
  );
}

function SelectPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="RecordIcon"
      lucide="CircleDotIcon"
      phosphor="RadioButtonIcon"
      remixicon="RiRadioButtonLine"
      tabler="IconCircleDot"
      {...props}
    />
  );
}

function MultiSelectPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="LeftToRightListBulletIcon"
      lucide="ListIcon"
      phosphor="ListIcon"
      remixicon="RiListUnordered"
      tabler="IconList"
      {...props}
    />
  );
}

function StatusPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="CheckmarkCircle02Icon"
      lucide="CircleCheckIcon"
      phosphor="CheckCircleIcon"
      remixicon="RiCheckboxCircleLine"
      tabler="IconCircleCheck"
      {...props}
    />
  );
}

function DatePropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="Calendar01Icon"
      lucide="CalendarIcon"
      phosphor="CalendarIcon"
      remixicon="RiCalendarLine"
      tabler="IconCalendar"
      {...props}
    />
  );
}

function FilesMediaPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="File01Icon"
      lucide="FileIcon"
      phosphor="FileIcon"
      remixicon="RiFileLine"
      tabler="IconFile"
      {...props}
    />
  );
}

function CheckboxPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="CheckmarkSquare02Icon"
      lucide="SquareCheckIcon"
      phosphor="CheckSquareIcon"
      remixicon="RiCheckboxLine"
      tabler="IconSquareCheck"
      {...props}
    />
  );
}

function UrlPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="Link01Icon"
      lucide="LinkIcon"
      phosphor="LinkIcon"
      remixicon="RiLink"
      tabler="IconLink"
      {...props}
    />
  );
}

function EmailPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="AtIcon"
      lucide="AtSignIcon"
      phosphor="AtIcon"
      remixicon="RiAtLine"
      tabler="IconAt"
      {...props}
    />
  );
}

function PhonePropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="CallIcon"
      lucide="PhoneIcon"
      phosphor="PhoneIcon"
      remixicon="RiPhoneLine"
      tabler="IconPhone"
      {...props}
    />
  );
}

function FormulaPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="FunctionSquareIcon"
      lucide="SquareFunctionIcon"
      phosphor="FunctionIcon"
      remixicon="RiFunctions"
      tabler="IconMathFunction"
      {...props}
    />
  );
}

function ButtonPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="CursorPointer01Icon"
      lucide="MousePointerClickIcon"
      phosphor="CursorClickIcon"
      remixicon="RiCursorLine"
      tabler="IconClick"
      {...props}
    />
  );
}

function RollupPropertyIcon(props: DataViewIconProps) {
  return (
    <IconPlaceholder
      hugeicons="Search01Icon"
      lucide="SearchIcon"
      phosphor="MagnifyingGlassIcon"
      remixicon="RiSearchLine"
      tabler="IconSearch"
      {...props}
    />
  );
}

/**
 * Mapping of property types to their icons.
 */
const PROPERTY_TYPE_ICONS: Record<PropertyType, DataViewIcon> = {
  text: TextPropertyIcon,
  number: NumberPropertyIcon,
  select: SelectPropertyIcon,
  multiSelect: MultiSelectPropertyIcon,
  status: StatusPropertyIcon,
  date: DatePropertyIcon,
  filesMedia: FilesMediaPropertyIcon,
  checkbox: CheckboxPropertyIcon,
  url: UrlPropertyIcon,
  email: EmailPropertyIcon,
  phone: PhonePropertyIcon,
  formula: FormulaPropertyIcon,
  button: ButtonPropertyIcon,
  rollup: RollupPropertyIcon,
};

/**
 * Get the icon component for a given property type.
 *
 * @param type - The property type
 * @returns The corresponding icon component
 */
function getPropertyIcon(type: PropertyType): DataViewIcon {
  return PROPERTY_TYPE_ICONS[type] ?? TextPropertyIcon;
}

interface StatusIconProps {
  className?: string;
  /** The status group's icon; a dashed circle when it has none. */
  icon?: IconComponent;
}

/** Icon of a status group or option, with a dashed circle as the default. */
function StatusIcon({ icon: Icon, className }: StatusIconProps) {
  if (Icon) {
    return <Icon className={className} />;
  }
  return (
    <IconPlaceholder
      className={className}
      hugeicons="DashedLineCircleIcon"
      lucide="CircleDashedIcon"
      phosphor="CircleDashedIcon"
      remixicon="RiCheckboxBlankCircleLine"
      tabler="IconCircleDashed"
    />
  );
}

export {
  type DataViewIcon,
  type DataViewIconProps,
  getPropertyIcon,
  PROPERTY_TYPE_ICONS,
  StatusIcon,
  type StatusIconProps,
};
