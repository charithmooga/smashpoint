import { Skeleton } from "@/components/ui/skeleton";

export default function TrackLoading() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center mb-8">
        <Skeleton className="h-9 w-56 mx-auto mb-2" />
        <Skeleton className="h-5 w-72 mx-auto" />
      </div>
      <div className="flex gap-2 max-w-md mx-auto">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-20" />
      </div>
    </div>
  );
}
