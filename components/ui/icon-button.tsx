import type { ComponentProps } from "react";
import { Button } from "./button";
import { Tooltip } from "./tooltip";

type IconButtonProps = Omit<ComponentProps<typeof Button>, "size" | "aria-label"> & { label: string };

/** Icon-only button. The label is required for screen readers and shown as a tooltip. */
export function IconButton({ label, variant = "ghost", ...props }: IconButtonProps) {
  return (
    <Tooltip content={label}>
      <Button size="icon" variant={variant} aria-label={label} {...props} />
    </Tooltip>
  );
}
