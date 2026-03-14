"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <h2 className="text-2xl font-bold text-foreground mb-2">
        Dashboard Error
      </h2>
      <p className="text-muted mb-6 text-center max-w-md">
        Something went wrong loading the admin dashboard. Please try again.
      </p>
      <Button onClick={reset}>Try Again</Button>
    </div>
  );
}
