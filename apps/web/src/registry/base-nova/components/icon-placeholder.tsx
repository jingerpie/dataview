/**
 * Demo-side stand-in for shadcn's `IconPlaceholder`. NOT a registry file.
 *
 * Registry files write every icon as
 *
 *   <IconPlaceholder lucide="SearchIcon" tabler="IconSearch"
 *     hugeicons="Search01Icon" phosphor="MagnifyingGlassIcon"
 *     remixicon="RiSearchLine" className="size-4" />
 *
 * When a consumer runs `shadcn add`, the CLI's icon transform replaces each
 * element with the icon of the `iconLibrary` in their components.json and
 * drops the import of this module (any import whose path contains
 * `icon-placeholder`). scripts/build-registry.ts leaves that import in
 * place, does not ship this file, and checks the element shape.
 *
 * Here, in the demo app, it renders the Lucide icon. Add an icon to
 * `LUCIDE_ICONS` before using it; the `lucide` prop only accepts its keys.
 * The element must stay self-closing, with every library name as a string
 * literal, or the CLI cannot rewrite it.
 */
import {
  ALargeSmallIcon,
  ArrowDownIcon,
  ArrowDownUpIcon,
  ArrowLeftIcon,
  ArrowUpNarrowWideIcon,
  AtSignIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  Columns2Icon,
  CopyIcon,
  CopyPlusIcon,
  EllipsisIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  FilterIcon,
  GripVerticalIcon,
  GroupIcon,
  HashIcon,
  ImageIcon,
  LinkIcon,
  ListFilterIcon,
  ListIcon,
  LoaderCircleIcon,
  LoaderIcon,
  MinusIcon,
  MousePointerClickIcon,
  PaletteIcon,
  PhoneIcon,
  PlusIcon,
  Repeat2Icon,
  SearchIcon,
  SearchXIcon,
  Settings2Icon,
  SquareCheckIcon,
  SquareFunctionIcon,
  Trash2Icon,
  TrashIcon,
  XIcon,
} from "lucide-react";
import type { ComponentProps } from "react";

const LUCIDE_ICONS = {
  ALargeSmallIcon,
  ArrowDownIcon,
  ArrowDownUpIcon,
  ArrowLeftIcon,
  ArrowUpNarrowWideIcon,
  AtSignIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  Columns2Icon,
  CopyIcon,
  CopyPlusIcon,
  EllipsisIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  FilterIcon,
  GripVerticalIcon,
  GroupIcon,
  HashIcon,
  ImageIcon,
  LinkIcon,
  ListFilterIcon,
  ListIcon,
  LoaderCircleIcon,
  LoaderIcon,
  MinusIcon,
  MousePointerClickIcon,
  PaletteIcon,
  PhoneIcon,
  PlusIcon,
  Repeat2Icon,
  SearchIcon,
  SearchXIcon,
  Settings2Icon,
  SquareCheckIcon,
  SquareFunctionIcon,
  Trash2Icon,
  TrashIcon,
  XIcon,
};

type IconPlaceholderProps = ComponentProps<"svg"> & {
  /** `@hugeicons/core-free-icons` export, e.g. `Search01Icon`. */
  hugeicons: string;
  /** `lucide-react` export, e.g. `SearchIcon`. */
  lucide: keyof typeof LUCIDE_ICONS;
  /** `@phosphor-icons/react` export, e.g. `MagnifyingGlassIcon`. */
  phosphor: string;
  /** `@remixicon/react` export, e.g. `RiSearchLine`. */
  remixicon: string;
  /** `@tabler/icons-react` export, e.g. `IconSearch`. */
  tabler: string;
};

function IconPlaceholder({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) {
  const Icon = LUCIDE_ICONS[lucide];
  return <Icon {...props} />;
}

export { IconPlaceholder, type IconPlaceholderProps };
