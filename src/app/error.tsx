"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <h2 className="text-2xl font-bold text-foreground mb-2">
        Something went wrong
      </h2>
      <p className="text-muted mb-6 text-center max-w-md">
        An unexpected error occurred. Please try again or contact us if the problem persists.
      </p>
      <Button onClick={reset}>Try Again</Button>
    </div>
  );
}
