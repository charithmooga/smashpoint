import type { Metadata } from "next";
import { OrderTable } from "@/components/order-table";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex, nofollow",
};

export default function AdminDashboardPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-sm text-muted mt-1">
          Manage and track all stringing orders.
        </p>
      </div>
      <OrderTable />
    </div>
  );
}
