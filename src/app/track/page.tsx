"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusStepper } from "@/components/status-stepper";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { OrderWithHistory } from "@/lib/supabase/types";
import type { OrderStatus } from "@/lib/constants";
import { Search, ArrowLeft, Clock } from "lucide-react";

export default function TrackPage() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState<OrderWithHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const fetchOrder = useCallback(async (trackingCode: string) => {
    if (!trackingCode.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${trackingCode.trim().toUpperCase()}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError("We couldn't find that order. Double-check your tracking code and try again.");
        } else {
          setError("Something went wrong. Please try again.");
        }
        setOrder(null);
        return;
      }

      const data = await response.json();
      setOrder(data.order);
    } catch {
      setError("Failed to connect. Please check your internet connection and try again.");
      setOrder(null);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }, []);

  // Auto-search if code is in URL
  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      fetchOrder(initialCode);
    }
  }, [initialCode, fetchOrder]);

  // Realtime subscription
  useEffect(() => {
    if (!order) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`order-${order.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          setOrder((prev) =>
            prev
              ? {
                  ...prev,
                  ...(payload.new as Partial<OrderWithHistory>),
                  status: (payload.new as { status: OrderStatus }).status,
                  status_history: prev.status_history,
                }
              : null
          );
          // Re-fetch to get updated status_history
          fetchOrder(order.tracking_code);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order?.id, order?.tracking_code, fetchOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(code);
  };

  const handleReset = () => {
    setOrder(null);
    setError(null);
    setSearched(false);
    setCode("");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10 sm:py-16">
      {/* Search State */}
      {!order && (
        <div className={searched ? "" : "py-12"}>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Track Your Order
            </h1>
            <p className="text-muted">
              Enter your tracking code to see the current status of your racket.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
            <Input
              placeholder="e.g. STR-A7K2"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="flex-1 text-center font-mono tracking-wider uppercase text-lg"
              autoFocus
            />
            <Button type="submit" loading={loading} disabled={!code.trim()}>
              <Search className="h-4 w-4 mr-1" />
              Track
            </Button>
          </form>

          {error && (
            <div className="mt-6 text-center">
              <div className="inline-block rounded-[var(--radius-md)] bg-destructive/10 border border-destructive/20 p-4 text-sm text-destructive">
                {error}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results State */}
      {order && (
        <div className="space-y-6 animate-fade-in">
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-sm text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Track another order
          </button>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Order {order.tracking_code}
              </h1>
              <p className="text-sm text-muted mt-1">
                Submitted {formatDate(order.created_at)}
              </p>
            </div>
            <Badge status={order.status} />
          </div>

          {/* Status Stepper */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted" />
                Order Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StatusStepper
                currentStatus={order.status}
                statusHistory={order.status_history}
              />
              {order.estimated_completion_at && order.status !== "picked_up" && (
                <p className="text-sm text-muted text-center mt-4">
                  Estimated completion:{" "}
                  <span className="font-medium text-foreground">
                    {formatDate(order.estimated_completion_at)}
                  </span>
                </p>
              )}
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted">Racket</span>
                  <p className="font-medium">
                    {order.racket_brand} {order.racket_model}
                  </p>
                </div>
                <div>
                  <span className="text-muted">String</span>
                  <p className="font-medium">
                    {order.customer_provides_string
                      ? "Customer provided"
                      : `${order.string_brand} ${order.string_model}`}
                  </p>
                </div>
                <div>
                  <span className="text-muted">Tension</span>
                  <p className="font-medium">
                    {order.string_tension_mains} lbs
                    {order.string_tension_crosses
                      ? ` / ${order.string_tension_crosses} lbs`
                      : ""}
                  </p>
                </div>
                {order.string_gauge && (
                  <div>
                    <span className="text-muted">Gauge</span>
                    <p className="font-medium">{order.string_gauge}</p>
                  </div>
                )}
                {order.rush_order && (
                  <div>
                    <span className="text-muted">Rush Order</span>
                    <p className="font-medium text-primary">Yes</p>
                  </div>
                )}
                {order.estimated_price && (
                  <div>
                    <span className="text-muted">Estimated Price</span>
                    <p className="font-medium">
                      ${order.estimated_price.toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          {order.status_history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Status History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[...order.status_history].reverse().map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-3 text-sm"
                    >
                      <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div>
                        <p className="font-medium">
                          Status changed to{" "}
                          <span className="text-primary">
                            {entry.new_status.replace(/_/g, " ")}
                          </span>
                        </p>
                        <p className="text-xs text-muted">
                          {formatDateTime(entry.changed_at)}
                        </p>
                        {entry.note && (
                          <p className="text-xs text-muted mt-1">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
