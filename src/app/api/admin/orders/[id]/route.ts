import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { statusUpdateSchema } from "@/lib/validations";
import { sendStatusUpdateEmail } from "@/lib/email/send";
import type { Order } from "@/lib/supabase/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify admin auth
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = statusUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Build update object (only include defined fields)
    const updateData: Record<string, unknown> = {};
    if (parsed.data.status) updateData.status = parsed.data.status;
    if (parsed.data.notes !== undefined && parsed.data.notes !== "") {
      updateData.notes = parsed.data.notes;
    }
    if (parsed.data.estimated_price !== undefined) {
      updateData.estimated_price = parsed.data.estimated_price;
    }
    if (parsed.data.estimated_completion_at) {
      updateData.estimated_completion_at = parsed.data.estimated_completion_at;
    }

    // Mark completion time if status is picked_up
    if (parsed.data.status === "picked_up") {
      updateData.completed_at = new Date().toISOString();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const { data, error } = await adminClient
      .from("orders")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update order error:", error);
      return NextResponse.json(
        { error: "Failed to update order" },
        { status: 500 }
      );
    }

    // Send status update email if status changed
    if (parsed.data.status) {
      sendStatusUpdateEmail(data as Order).catch(console.error);
    }

    return NextResponse.json({ order: data });
  } catch (err) {
    console.error("Admin update error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
