"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime, formatCurrency } from "@/lib/utils";
import { ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import type { Order, StatusHistoryEntry } from "@/lib/supabase/types";
import { X, Save, Mail, Phone } from "lucide-react";

interface OrderDetailPanelProps {
  order: Order;
  onClose: () => void;
  onUpdate: () => void;
}

export function OrderDetailPanel({
  order,
  onClose,
  onUpdate,
}: OrderDetailPanelProps) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [notes, setNotes] = useState(order.notes || "");
  const [price, setPrice] = useState(
    order.estimated_price?.toString() || ""
  );
  const [estimatedCompletion, setEstimatedCompletion] = useState(
    order.estimated_completion_at
      ? new Date(order.estimated_completion_at).toISOString().split("T")[0]
      : ""
  );
  const [saving, setSaving] = useState(false);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryEntry[]>([]);

  // Reset form when order changes
  useEffect(() => {
    setStatus(order.status);
    setNotes(order.notes || "");
    setPrice(order.estimated_price?.toString() || "");
    setEstimatedCompletion(
      order.estimated_completion_at
        ? new Date(order.estimated_completion_at).toISOString().split("T")[0]
        : ""
    );
    // Fetch status history
    fetchStatusHistory();
  }, [order.id]);

  const fetchStatusHistory = async () => {
    try {
      const response = await fetch(
        `/api/orders/${order.tracking_code}`
      );
      if (response.ok) {
        const data = await response.json();
        setStatusHistory(data.order.status_history || []);
      }
    } catch {
      // Ignore
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const updateData: Record<string, unknown> = {};
      if (status !== order.status) updateData.status = status;
      if (notes !== (order.notes || "")) updateData.notes = notes;
      if (price !== (order.estimated_price?.toString() || ""))
        updateData.estimated_price = price ? parseFloat(price) : undefined;
      if (estimatedCompletion) {
        updateData.estimated_completion_at = new Date(
          estimatedCompletion
        ).toISOString();
      }

      if (Object.keys(updateData).length === 0) {
        setSaving(false);
        return;
      }

      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error("Failed to update");
      }

      onUpdate();
      fetchStatusHistory();
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setSaving(false);
    }
  };

  // Get valid next statuses (only forward transitions)
  const currentIndex = ORDER_STATUSES.indexOf(order.status);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-white shadow-xl overflow-y-auto animate-slide-in-right">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold">
              Order{" "}
              <span className="text-primary font-mono">
                {order.tracking_code}
              </span>
            </h2>
            <p className="text-sm text-muted">
              Submitted {formatDate(order.created_at)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-[var(--radius-md)] hover:bg-surface-hover text-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Current Status */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Status:</span>
            <Badge status={order.status} />
          </div>

          {/* Customer Info */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">
              Customer
            </h3>
            <div className="space-y-1 text-sm">
              <p className="font-medium">{order.customer_name}</p>
              <p className="flex items-center gap-1.5 text-muted">
                <Mail className="h-3.5 w-3.5" />
                <a
                  href={`mailto:${order.customer_email}`}
                  className="hover:text-primary transition-colors"
                >
                  {order.customer_email}
                </a>
              </p>
              {order.customer_phone && (
                <p className="flex items-center gap-1.5 text-muted">
                  <Phone className="h-3.5 w-3.5" />
                  <a
                    href={`tel:${order.customer_phone}`}
                    className="hover:text-primary transition-colors"
                  >
                    {order.customer_phone}
                  </a>
                </p>
              )}
            </div>
          </div>

          {/* Racket & String Details */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">
              Racket & String
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted block text-xs">Racket</span>
                <span className="font-medium">
                  {order.racket_brand} {order.racket_model}
                </span>
              </div>
              <div>
                <span className="text-muted block text-xs">String</span>
                <span className="font-medium">
                  {order.customer_provides_string
                    ? "Customer provided"
                    : `${order.string_brand} ${order.string_model}`}
                </span>
              </div>
              <div>
                <span className="text-muted block text-xs">Tension</span>
                <span className="font-medium">
                  {order.string_tension_mains} lbs
                  {order.string_tension_crosses
                    ? ` / ${order.string_tension_crosses} lbs`
                    : ""}
                </span>
              </div>
              {order.string_gauge && (
                <div>
                  <span className="text-muted block text-xs">Gauge</span>
                  <span className="font-medium">{order.string_gauge}</span>
                </div>
              )}
              {order.rush_order && (
                <div>
                  <span className="text-muted block text-xs">Rush</span>
                  <span className="font-medium text-primary">Yes</span>
                </div>
              )}
            </div>
          </div>

          <hr className="border-border" />

          {/* Status Update */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">
              Update Status
            </h3>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className="flex h-10 w-full rounded-[var(--radius-md)] border border-border bg-white px-3 py-2 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
            >
              {ORDER_STATUSES.map((s, index) => (
                <option
                  key={s}
                  value={s}
                  disabled={index < currentIndex}
                >
                  {STATUS_LABELS[s]}
                  {index < currentIndex ? " (past)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <Input
            label="Estimated Price ($)"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 35.00"
          />

          {/* Estimated Completion */}
          <Input
            label="Estimated Completion"
            type="date"
            value={estimatedCompletion}
            onChange={(e) => setEstimatedCompletion(e.target.value)}
          />

          {/* Notes */}
          <Textarea
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Internal notes about this order..."
          />

          {/* Save Button */}
          <Button
            onClick={handleSave}
            loading={saving}
            className="w-full"
          >
            <Save className="h-4 w-4 mr-1" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>

          {/* Status History */}
          {statusHistory.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">
                Status History
              </h3>
              <div className="space-y-2">
                {[...statusHistory].reverse().map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-2 text-xs"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div>
                      <span className="text-muted">
                        {entry.old_status?.replace(/_/g, " ") || "new"}{" "}
                        &rarr;{" "}
                      </span>
                      <span className="font-medium">
                        {entry.new_status.replace(/_/g, " ")}
                      </span>
                      <span className="text-muted block">
                        {formatDateTime(entry.changed_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
