/**
 * Classes for a `CommandShortcut` that holds trailing content in a stock
 * `CommandItem` (a value, chevron, icon or switch). Wrapping trailing content
 * in `CommandShortcut` hides the item's reserved check icon, the same way
 * stock shadcn handles keyboard shortcuts; these classes undo the shortcut's
 * small tracked text so the content keeps its own look.
 */
export const COMMAND_ITEM_TRAILING_CLASS =
  "flex items-center gap-2 text-sm tracking-normal";
