"use client";

import type { ButtonAction } from "@jingerpie/dataview-core";
import { Button } from "@sparkyidea/ui/components/button";
import { ButtonGroup } from "@sparkyidea/ui/components/button-group";

interface ButtonPropertyProps {
  buttons: ButtonAction[];
  className?: string;
}

/**
 * Renders action buttons for a data row.
 * Receives pre-computed button actions from the value function.
 */
export function ButtonProperty({ buttons, className }: ButtonPropertyProps) {
  if (buttons.length === 0) {
    return null;
  }

  const rootProps = { className, "data-slot": "dataview-property-button" };

  const renderButton = (action: ButtonAction, isRoot = false) => {
    const { label, icon: Icon, onClick, isPending, disabled } = action;

    return (
      <Button
        {...(isRoot ? rootProps : {})}
        disabled={disabled || isPending}
        key={label}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        variant="outline"
      >
        {Icon && <Icon data-icon="inline-start" />}
        {label}
      </Button>
    );
  };

  // Single button - no need for ButtonGroup wrapper
  if (buttons.length === 1 && buttons[0]) {
    return renderButton(buttons[0], true);
  }

  // Multiple buttons - use ButtonGroup. It keeps its stock data-slot:
  // stock buttons round their corners with in-data-[slot=button-group].
  return (
    <ButtonGroup className={className} orientation="horizontal">
      {buttons.map((action) => renderButton(action))}
    </ButtonGroup>
  );
}
