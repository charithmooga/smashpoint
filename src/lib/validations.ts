import { z } from "zod";
import { ORDER_STATUSES, TENSION_MIN, TENSION_MAX } from "./constants";

// ============================================
// Order Form Schema (used by submit form + POST API)
// ============================================
export const orderFormSchema = z.object({
  // Customer info
  customer_name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters"),
  customer_email: z
    .string()
    .email("Please enter a valid email address"),
  customer_phone: z.string().max(20).optional(),

  // Racket details
  racket_brand: z
    .string()
    .min(1, "Please select a racket brand"),
  racket_model: z
    .string()
    .min(1, "Please enter the racket model"),

  // String details
  customer_provides_string: z.boolean(),
  string_brand: z
    .string()
    .min(1, "Please select a string brand"),
  string_model: z
    .string()
    .min(1, "Please enter the string model"),
  string_tension_mains: z
    .coerce.number()
    .min(TENSION_MIN, `Minimum tension is ${TENSION_MIN} lbs`)
    .max(TENSION_MAX, `Maximum tension is ${TENSION_MAX} lbs`),
  string_tension_crosses: z
    .coerce.number()
    .min(TENSION_MIN, `Minimum tension is ${TENSION_MIN} lbs`)
    .max(TENSION_MAX, `Maximum tension is ${TENSION_MAX} lbs`)
    .nullable()
    .optional(),
  string_gauge: z.string().optional(),

  // Options
  rush_order: z.boolean(),

  // Notes
  notes: z.string().max(500, "Notes must be under 500 characters").optional(),
});

// Manually define the form data type to avoid Zod v4 inference issues
export interface OrderFormData {
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  racket_brand: string;
  racket_model: string;
  customer_provides_string: boolean;
  string_brand: string;
  string_model: string;
  string_tension_mains: number;
  string_tension_crosses?: number | null;
  string_gauge?: string;
  rush_order: boolean;
  notes?: string;
}

// ============================================
// Status Update Schema (used by admin PATCH API)
// ============================================
export const statusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  notes: z.string().max(1000).optional(),
  estimated_price: z.coerce.number().min(0).nullable().optional(),
  estimated_completion_at: z.string().optional(),
});

export interface StatusUpdateData {
  status?: typeof ORDER_STATUSES[number];
  notes?: string;
  estimated_price?: number | null;
  estimated_completion_at?: string;
}

// ============================================
// Tracking Code Schema
// ============================================
export const trackingCodeSchema = z.object({
  code: z
    .string()
    .min(1, "Please enter a tracking code")
    .transform((val) => val.trim().toUpperCase()),
});
