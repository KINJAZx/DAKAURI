export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { checkProductionEnv } = await import("@/lib/env");
  const { errors, warnings } = checkProductionEnv();
  for (const message of warnings) console.warn(`[konfigurasi] ${message}`);
  if (errors.length > 0) {
    throw new Error(`Situs dihentikan karena konfigurasi belum lengkap:\n- ${errors.join("\n- ")}`);
  }
}
