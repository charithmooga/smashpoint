"use client";

import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils";
import { ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import type { StatusHistoryEntry } from "@/lib/supabase/types";
import { Check } from "lucide-react";

interface StatusStepperProps {
  currentStatus: OrderStatus;
  statusHistory: StatusHistoryEntry[];
}

export function StatusStepper({ currentStatus, statusHistory }: StatusStepperProps) {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus);

  // Build a map from status to its timestamp
  const statusTimestamps: Partial<Record<OrderStatus, string>> = {};
  for (const entry of statusHistory) {
    statusTimestamps[entry.new_status] = entry.changed_at;
  }

  return (
    <div className="py-4">
      {/* Desktop: horizontal */}
      <div className="hidden sm:flex items-start justify-between">
        {ORDER_STATUSES.map((status, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;

          return (
            <div
              key={status}
              className="flex flex-col items-center flex-1 relative"
            >
              {/* Connecting line */}
              {index > 0 && (
                <div
                  className={cn(
                    "absolute top-5 -left-1/2 w-full h-0.5",
                    isCompleted || isCurrent
                      ? "bg-primary"
                      : "bg-border border-dashed"
                  )}
                  style={{ zIndex: 0 }}
                />
              )}

              {/* Circle */}
              <div
                className={cn(
                  "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all",
                  isCompleted && "bg-primary border-primary text-white",
                  isCurrent && "bg-primary border-primary text-white scale-110 animate-pulse-gentle",
                  isFuture && "bg-white border-border text-muted"
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span className="text-xs font-bold">{index + 1}</span>
                )}
              </div>

              {/* Label */}
              <span
                className={cn(
                  "mt-2 text-xs font-medium text-center",
                  isCurrent ? "text-primary font-semibold" : "text-muted"
                )}
              >
                {STATUS_LABELS[status]}
              </span>

              {/* Timestamp */}
              {statusTimestamps[status] && (
                <span className="mt-1 text-[10px] text-muted text-center">
                  {formatDateTime(statusTimestamps[status])}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile: vertical */}
      <div className="sm:hidden space-y-0">
        {ORDER_STATUSES.map((status, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;
          const isLast = index === ORDER_STATUSES.length - 1;

          return (
            <div key={status} className="flex items-start gap-3">
              {/* Circle + line */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all shrink-0",
                    isCompleted && "bg-primary border-primary text-white",
                    isCurrent && "bg-primary border-primary text-white animate-pulse-gentle",
                    isFuture && "bg-white border-border text-muted"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span className="text-xs font-bold">{index + 1}</span>
                  )}
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      "w-0.5 h-8",
                      isCompleted ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>

              {/* Label */}
              <div className="pt-1">
                <span
                  className={cn(
                    "text-sm font-medium",
                    isCurrent ? "text-primary font-semibold" : "text-muted"
                  )}
                >
                  {STATUS_LABELS[status]}
                </span>
                {statusTimestamps[status] && (
                  <p className="text-xs text-muted">
                    {formatDateTime(statusTimestamps[status])}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
