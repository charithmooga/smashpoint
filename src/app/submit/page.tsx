import type { Metadata } from "next";
import { OrderForm } from "@/components/order-form";

export const metadata: Metadata = {
  title: "Submit Your Racket",
  description: "Submit your tennis racket for professional stringing service.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Submit Your Racket
        </h1>
        <p className="text-muted">
          Fill in the details below and we&apos;ll get your racket strung to perfection.
        </p>
      </div>
      <OrderForm />
    </div>
  );
}
