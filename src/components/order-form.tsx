"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { orderFormSchema, type OrderFormData } from "@/lib/validations";
import { RACKET_BRANDS, STRING_BRANDS, STRING_GAUGES, TENSION_MIN, TENSION_MAX } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderConfirmation } from "@/components/order-confirmation";

export function OrderForm() {
  const [submittedOrder, setSubmittedOrder] = useState<{
    trackingCode: string;
    orderId: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema) as any,
    defaultValues: {
      customer_provides_string: false,
      rush_order: false,
      string_brand: "",
      string_model: "",
      string_gauge: "",
      notes: "",
      customer_phone: "",
    },
  });

  const customerProvidesString = watch("customer_provides_string");

  const onSubmit = async (data: OrderFormData) => {
    setSubmitError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit order");
      }

      const result = await response.json();
      setSubmittedOrder(result);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  };

  const handleReset = () => {
    setSubmittedOrder(null);
    setSubmitError(null);
    reset();
  };

  if (submittedOrder) {
    return (
      <OrderConfirmation
        trackingCode={submittedOrder.trackingCode}
        onSubmitAnother={handleReset}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Section 1: Customer Info */}
      <Card>
        <CardHeader>
          <CardTitle>Your Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Name"
            required
            placeholder="John Smith"
            error={errors.customer_name?.message}
            {...register("customer_name")}
          />
          <Input
            label="Email"
            required
            type="email"
            placeholder="john@example.com"
            error={errors.customer_email?.message}
            {...register("customer_email")}
          />
          <Input
            label="Phone"
            type="tel"
            placeholder="(555) 123-4567"
            hint="Optional — we'll use this if we need to reach you quickly"
            error={errors.customer_phone?.message}
            {...register("customer_phone")}
          />
        </CardContent>
      </Card>

      {/* Section 2: Racket Details */}
      <Card>
        <CardHeader>
          <CardTitle>Racket Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select
            label="Racket Brand"
            required
            placeholder="Select a brand"
            options={RACKET_BRANDS.map((b) => ({ value: b, label: b }))}
            error={errors.racket_brand?.message}
            {...register("racket_brand")}
          />
          <Input
            label="Racket Model"
            required
            placeholder="e.g. Pro Staff 97, Pure Aero"
            error={errors.racket_model?.message}
            {...register("racket_model")}
          />
        </CardContent>
      </Card>

      {/* Section 3: String Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>String Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Customer provides string toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary/50"
              {...register("customer_provides_string")}
            />
            <span className="text-sm font-medium text-foreground">
              I&apos;m providing my own string
            </span>
          </label>

          {!customerProvidesString ? (
            <>
              <Select
                label="String Brand"
                required
                placeholder="Select a brand"
                options={STRING_BRANDS.map((b) => ({ value: b, label: b }))}
                error={errors.string_brand?.message}
                {...register("string_brand")}
              />
              <Input
                label="String Model"
                required
                placeholder="e.g. ALU Power, RPM Blast"
                error={errors.string_model?.message}
                {...register("string_model")}
              />
            </>
          ) : (
            <div className="rounded-[var(--radius-md)] bg-surface p-3 text-sm text-muted">
              Please bring your string when you drop off your racket. Note the brand
              and model in the additional notes section below.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Tension — Mains (lbs)"
              required
              type="number"
              min={TENSION_MIN}
              max={TENSION_MAX}
              placeholder="e.g. 55"
              error={errors.string_tension_mains?.message}
              {...register("string_tension_mains")}
            />
            <Input
              label="Tension — Crosses (lbs)"
              type="number"
              min={TENSION_MIN}
              max={TENSION_MAX}
              placeholder="Same as mains"
              hint="Leave blank for same as mains"
              error={errors.string_tension_crosses?.message}
              {...register("string_tension_crosses")}
            />
          </div>

          <Select
            label="String Gauge"
            placeholder="Select gauge (optional)"
            options={STRING_GAUGES.map((g) => ({ value: g, label: g }))}
            error={errors.string_gauge?.message}
            {...register("string_gauge")}
          />

          {/* Rush order toggle */}
          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary/50"
                {...register("rush_order")}
              />
              <span className="text-sm font-medium text-foreground">
                Rush order
              </span>
            </label>
            <p className="mt-1 text-xs text-muted ml-7">
              Rush orders are prioritized and may incur additional charges.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Additional Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Any special instructions, preferences, or details we should know about..."
            error={errors.notes?.message}
            {...register("notes")}
          />
        </CardContent>
      </Card>

      {/* Submit */}
      {submitError && (
        <div className="rounded-[var(--radius-md)] bg-destructive/10 border border-destructive/20 p-4 text-sm text-destructive">
          {submitError}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Submitting..." : "Submit Order"}
      </Button>
    </form>
  );
}
