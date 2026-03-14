import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ trackingCode: string }> }
) {
  try {
    const { trackingCode } = await params;

    if (!trackingCode) {
      return NextResponse.json(
        { error: "Tracking code is required" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Fetch order by tracking code
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("tracking_code", trackingCode.toUpperCase())
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // Fetch status history
    const { data: statusHistory } = await supabase
      .from("status_history")
      .select("*")
      .eq("order_id", order.id)
      .order("changed_at", { ascending: true });

    return NextResponse.json({
      order: {
        ...order,
        status_history: statusHistory || [],
      },
    });
  } catch (err) {
    console.error("Fetch order error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
