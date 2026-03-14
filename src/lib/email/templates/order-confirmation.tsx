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

interface OrderConfirmationEmailProps {
  order: Order;
  appUrl: string;
}

export function OrderConfirmationEmail({ order, appUrl }: OrderConfirmationEmailProps) {
  const trackingUrl = `${appUrl}/track?code=${order.tracking_code}`;

  return (
    <Html>
      <Head />
      <Preview>Your stringing order has been received - {order.tracking_code}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={logo}>SmashPoint</Heading>
          <Hr style={hr} />

          <Heading style={heading}>Order Confirmed!</Heading>

          <Text style={text}>
            Hi {order.customer_name},
          </Text>

          <Text style={text}>
            We&apos;ve received your stringing order. Here&apos;s your tracking code:
          </Text>

          <Section style={trackingCodeBox}>
            <Text style={trackingCodeText}>{order.tracking_code}</Text>
          </Section>

          <Text style={text}>
            <Link href={trackingUrl} style={link}>
              Track your order here
            </Link>
          </Text>

          <Hr style={hr} />

          <Heading as="h3" style={subheading}>Order Summary</Heading>

          <Text style={detailText}>
            <strong>Racket:</strong> {order.racket_brand} {order.racket_model}
          </Text>
          <Text style={detailText}>
            <strong>String:</strong> {order.string_brand} {order.string_model}
          </Text>
          <Text style={detailText}>
            <strong>Tension:</strong> {order.string_tension_mains} lbs
            {order.string_tension_crosses
              ? ` / ${order.string_tension_crosses} lbs`
              : " (mains & crosses)"}
          </Text>
          {order.string_gauge && (
            <Text style={detailText}>
              <strong>Gauge:</strong> {order.string_gauge}
            </Text>
          )}
          {order.rush_order && (
            <Text style={detailText}>
              <strong>Rush Order:</strong> Yes
            </Text>
          )}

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

const subheading = {
  fontSize: "16px",
  fontWeight: "600" as const,
  color: "#111827",
  margin: "16px 0 8px 0",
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

const trackingCodeBox = {
  backgroundColor: "#f0fdf4",
  border: "2px dashed #16a34a",
  borderRadius: "8px",
  padding: "16px",
  textAlign: "center" as const,
  margin: "16px 0",
};

const trackingCodeText = {
  fontSize: "28px",
  fontWeight: "700" as const,
  color: "#16a34a",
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

export default OrderConfirmationEmail;
