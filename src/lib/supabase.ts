import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
const normalizedKey = publishableKey.toLowerCase();

function jwtRole(key: string): string | null {
  const payload = key.split(".")[1];
  if (!payload) return null;
  try {
    const encoded = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "="));
    const value: unknown = JSON.parse(decoded);
    return typeof value === "object" &&
      value !== null &&
      "role" in value &&
      typeof value.role === "string"
      ? value.role
      : null;
  } catch {
    return null;
  }
}

const isSecretKey =
  normalizedKey.startsWith("sb_secret_") ||
  normalizedKey.includes("service_role") ||
  jwtRole(publishableKey) === "service_role";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const supabaseConfigError = isSecretKey
  ? "Use a Supabase publishable key, not a secret or service-role key."
  : supabaseUrl && !isHttpUrl(supabaseUrl)
    ? "The Supabase URL must be a valid HTTPS URL."
    : null;

export const supabase =
  supabaseUrl && publishableKey && !supabaseConfigError
    ? createClient(supabaseUrl, publishableKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
        },
      })
    : null;
