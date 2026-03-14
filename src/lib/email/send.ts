import { Resend } from "resend";
import { OrderConfirmationEmail } from "./templates/order-confirmation";
import { StatusUpdateEmail, getStatusEmailConfig } from "./templates/status-update";
import type { Order } from "@/lib/supabase/types";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export async function sendOrderConfirmation(order: Order) {
  try {
    const resend = getResend();
    const appUrl = getAppUrl();
    await resend.emails.send({
      from: "SmashPoint <onboarding@resend.dev>",
      to: order.customer_email,
      subject: `Your stringing order has been received - ${order.tracking_code}`,
      react: OrderConfirmationEmail({ order, appUrl }),
    });
  } catch (error) {
    console.error("Failed to send order confirmation email:", error);
  }
}

export async function sendStatusUpdateEmail(order: Order) {
  const config = getStatusEmailConfig(order.status);
  if (!config) return; // Only send for specific status transitions

  try {
    const resend = getResend();
    const appUrl = getAppUrl();
    await resend.emails.send({
      from: "SmashPoint <onboarding@resend.dev>",
      to: order.customer_email,
      subject: `${config.subject} - ${order.tracking_code}`,
      react: StatusUpdateEmail({ order, appUrl }),
    });
  } catch (error) {
    console.error("Failed to send status update email:", error);
  }
}
