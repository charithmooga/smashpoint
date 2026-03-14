"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Order } from "@/lib/supabase/types";

const columnHelper = createColumnHelper<Order>();

export const orderColumns = [
  columnHelper.accessor("tracking_code", {
    header: "Tracking Code",
    cell: (info) => (
      <span className="font-mono font-medium text-primary">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor("customer_name", {
    header: "Customer",
    cell: (info) => (
      <div>
        <p className="font-medium">{info.getValue()}</p>
        <p className="text-xs text-muted">{info.row.original.customer_email}</p>
      </div>
    ),
  }),
  columnHelper.display({
    id: "racket",
    header: "Racket",
    cell: (info) => (
      <span className="text-sm">
        {info.row.original.racket_brand} {info.row.original.racket_model}
      </span>
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => <Badge status={info.getValue()} />,
  }),
  columnHelper.accessor("estimated_price", {
    header: "Price",
    cell: (info) => {
      const value = info.getValue();
      return value ? (
        <span className="text-sm">{formatCurrency(value)}</span>
      ) : (
        <span className="text-xs text-muted">-</span>
      );
    },
  }),
  columnHelper.accessor("created_at", {
    header: "Submitted",
    cell: (info) => (
      <span className="text-sm text-muted">{formatDate(info.getValue())}</span>
    ),
  }),
];
