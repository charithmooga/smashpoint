import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { STATUS_COLORS, STATUS_LABELS, type OrderStatus } from "@/lib/constants";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: OrderStatus;
}

function Badge({ status, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_COLORS[status],
        className
      )}
      {...props}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export { Badge, type BadgeProps };
