import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <h1 className="text-6xl font-bold text-primary mb-2">404</h1>
      <h2 className="text-xl font-semibold text-foreground mb-2">
        Page Not Found
      </h2>
      <p className="text-muted mb-6 text-center max-w-md">
        The page you&apos;re looking for doesn&apos;t exist. It might have been moved or removed.
      </p>
      <div className="flex gap-3">
        <Link href="/">
          <Button>Go Home</Button>
        </Link>
        <Link href="/track">
          <Button variant="outline">Track an Order</Button>
        </Link>
      </div>
    </div>
  );
}
