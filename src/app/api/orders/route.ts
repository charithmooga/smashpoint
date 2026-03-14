import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { orderFormSchema } from "@/lib/validations";
import { sendOrderConfirmation } from "@/lib/email/send";
import type { Order } from "@/lib/supabase/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Prepare insert data
    const insertData = {
      customer_name: parsed.data.customer_name,
      customer_email: parsed.data.customer_email,
      customer_phone: parsed.data.customer_phone || null,
      racket_brand: parsed.data.racket_brand,
      racket_model: parsed.data.racket_model,
      string_brand: parsed.data.string_brand,
      string_model: parsed.data.string_model,
      string_tension_mains: parsed.data.string_tension_mains,
      string_tension_crosses: parsed.data.string_tension_crosses || null,
      string_gauge: parsed.data.string_gauge || null,
      customer_provides_string: parsed.data.customer_provides_string,
      rush_order: parsed.data.rush_order,
      notes: parsed.data.notes || null,
    };

    const { data, error } = await supabase
      .from("orders")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to create order" },
        { status: 500 }
      );
    }

    // Send confirmation email (fire and forget)
    sendOrderConfirmation(data as Order).catch(console.error);

    return NextResponse.json(
      {
        trackingCode: data.tracking_code,
        orderId: data.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
