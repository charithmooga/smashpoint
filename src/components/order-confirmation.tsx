"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Copy, Check, ArrowRight } from "lucide-react";

interface OrderConfirmationProps {
  trackingCode: string;
  onSubmitAnother: () => void;
}

export function OrderConfirmation({
  trackingCode,
  onSubmitAnother,
}: OrderConfirmationProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers that don't support clipboard API
    }
  };

  return (
    <Card className="text-center animate-fade-in">
      <CardContent className="pt-8 pb-8 space-y-6">
        {/* Success Icon */}
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle className="h-10 w-10 text-primary" />
          </div>
        </div>

        {/* Heading */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Order Submitted!
          </h2>
          <p className="text-muted">
            We&apos;ve received your stringing order. You&apos;ll get a confirmation email shortly.
          </p>
        </div>

        {/* Tracking Code */}
        <div className="bg-surface rounded-[var(--radius-lg)] p-6 border border-border">
          <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">
            Your Tracking Code
          </p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-primary tracking-widest font-mono">
              {trackingCode}
            </span>
            <button
              onClick={copyToClipboard}
              className="p-2 rounded-[var(--radius-md)] hover:bg-surface-hover transition-colors text-muted hover:text-foreground"
              title="Copy tracking code"
            >
              {copied ? (
                <Check className="h-5 w-5 text-primary" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/track?code=${trackingCode}`}>
            <Button size="lg" className="w-full sm:w-auto">
              Track Your Order
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            onClick={onSubmitAnother}
            className="w-full sm:w-auto"
          >
            Submit Another Order
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
