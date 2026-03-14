import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { Order } from "@/lib/supabase/types";
import { STATUS_LABELS, type OrderStatus } from "@/lib/constants";

interface StatusUpdateEmailProps {
  order: Order;
  appUrl: string;
}

const statusMessages: Partial<Record<OrderStatus, { subject: string; heading: string; body: string }>> = {
  in_progress: {
    subject: "Your racket is being strung",
    heading: "We're Working on Your Racket!",
    body: "Great news! We've started stringing your racket. We'll notify you as soon as it's ready for pickup.",
  },
  strung: {
    subject: "Your racket has been strung",
    heading: "Stringing Complete!",
    body: "Your racket has been strung and is going through final quality checks.",
  },
  ready_for_pickup: {
    subject: "Your racket is ready for pickup!",
    heading: "Ready for Pickup!",
    body: "Your racket is strung and ready to go. Come pick it up at your convenience during our business hours.",
  },
};

export function getStatusEmailConfig(status: OrderStatus) {
  return statusMessages[status] || null;
}

export function StatusUpdateEmail({ order, appUrl }: StatusUpdateEmailProps) {
  const config = statusMessages[order.status];
  if (!config) return null;

  const trackingUrl = `${appUrl}/track?code=${order.tracking_code}`;

  return (
    <Html>
      <Head />
      <Preview>{config.subject} - {order.tracking_code}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={logo}>SmashPoint</Heading>
          <Hr style={hr} />

          <Heading style={heading}>{config.heading}</Heading>

          <Text style={text}>
            Hi {order.customer_name},
          </Text>

          <Text style={text}>{config.body}</Text>

          <Section style={statusBox}>
            <Text style={statusLabel}>Current Status</Text>
            <Text style={statusValue}>{STATUS_LABELS[order.status]}</Text>
          </Section>

          {order.estimated_completion_at && order.status === "in_progress" && (
            <Text style={text}>
              <strong>Estimated completion:</strong>{" "}
              {new Date(order.estimated_completion_at).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          )}

          <Section style={trackingCodeBox}>
            <Text style={trackingCodeLabel}>Tracking Code</Text>
            <Text style={trackingCodeText}>{order.tracking_code}</Text>
          </Section>

          <Text style={text}>
            <Link href={trackingUrl} style={link}>
              View your order status
            </Link>
          </Text>

          <Hr style={hr} />

          <Text style={detailText}>
            <strong>Racket:</strong> {order.racket_brand} {order.racket_model}
          </Text>
          <Text style={detailText}>
            <strong>String:</strong> {order.string_brand} {order.string_model} @ {order.string_tension_mains} lbs
          </Text>

          <Hr style={hr} />

          <Text style={footerText}>
            SmashPoint Tennis Stringing Service
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: "#f9fafb",
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "32px",
  maxWidth: "480px",
  borderRadius: "8px",
};

const logo = {
  fontSize: "20px",
  fontWeight: "700" as const,
  color: "#16a34a",
  margin: "0 0 16px 0",
};

const heading = {
  fontSize: "24px",
  fontWeight: "600" as const,
  color: "#111827",
  margin: "24px 0 16px 0",
};

const text = {
  fontSize: "14px",
  lineHeight: "24px",
  color: "#374151",
};

const detailText = {
  fontSize: "14px",
  lineHeight: "20px",
  color: "#374151",
  margin: "4px 0",
};

const statusBox = {
  backgroundColor: "#eff6ff",
  borderRadius: "8px",
  padding: "16px",
  textAlign: "center" as const,
  margin: "16px 0",
};

const statusLabel = {
  fontSize: "12px",
  fontWeight: "500" as const,
  color: "#6b7280",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
  margin: "0 0 4px 0",
};

const statusValue = {
  fontSize: "18px",
  fontWeight: "700" as const,
  color: "#2563eb",
  margin: "0",
};

const trackingCodeBox = {
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
  padding: "12px",
  textAlign: "center" as const,
  margin: "16px 0",
};

const trackingCodeLabel = {
  fontSize: "11px",
  fontWeight: "500" as const,
  color: "#9ca3af",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
  margin: "0 0 4px 0",
};

const trackingCodeText = {
  fontSize: "20px",
  fontWeight: "700" as const,
  color: "#111827",
  letterSpacing: "2px",
  margin: "0",
};

const link = {
  color: "#16a34a",
  textDecoration: "underline",
};

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0",
};

const footerText = {
  fontSize: "12px",
  color: "#9ca3af",
  textAlign: "center" as const,
};

export default StatusUpdateEmail;
