import crypto from "crypto";
import { getAppOrigin } from "@/lib/env";

export interface OutboundEmail {
  to: string;
  subject: string;
  text: string;
  kind: "inbox_notification" | "admin_invite" | "password_reset";
  correlationId: string;
}

type MailSink = (mail: OutboundEmail) => Promise<void>;

let testMailHook: MailSink | null = null;

export function setTestMailHook(hook: MailSink | null) {
  testMailHook = hook;
}

export async function sendTransactionalEmail(
  params: Omit<OutboundEmail, "correlationId">
): Promise<{ delivered: boolean; correlationId: string }> {
  const correlationId = crypto.randomUUID();
  const payload: OutboundEmail = { ...params, correlationId };

  if (testMailHook) {
    await testMailHook(payload);
    return { delivered: true, correlationId };
  }

  const provider = (process.env.MAIL_PROVIDER ?? "console").toLowerCase();

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY belum dikonfigurasi.");
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM ?? "DAKAURI UPJ <noreply@example.invalid>",
          to: [payload.to],
          subject: payload.subject,
          text: payload.text,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`Resend HTTP ${res.status}`);
      }
      return { delivered: true, correlationId };
    } finally {
      clearTimeout(timer);
    }
  }

  // Default dev console sink — never log secrets or message bodies in production
  if (process.env.NODE_ENV !== "production") {
    console.info(
      JSON.stringify({
        event: "mail_dev_sink",
        kind: payload.kind,
        subject: payload.subject,
        correlationId,
        timestamp: new Date().toISOString(),
      })
    );
  }
  return { delivered: true, correlationId };
}

export async function notifyInboxSubmission(params: {
  recipient: string;
  messageId: number;
  inquiryType: string;
}): Promise<{ delivered: boolean; correlationId: string }> {
  const origin = getAppOrigin();
  const inboxUrl = `${origin}/admin/inbox?messageId=${params.messageId}`;
  // Per 06-operations.md: notification includes protected link & opaque identifier only (NO PII/body)
  return sendTransactionalEmail({
    to: params.recipient,
    subject: `[UKM DAKAURI] Pesan masuk baru #${params.messageId} (${params.inquiryType})`,
    text: `Terdapat pesan kemitraan/kontak baru dengan ID #${params.messageId}.\nBuka panel admin untuk meninjau: ${inboxUrl}`,
    kind: "inbox_notification",
  });
}

export async function sendAccountActionLink(params: {
  to: string;
  name: string;
  purpose: "Invite" | "Reset";
  rawToken: string;
}): Promise<{ delivered: boolean; correlationId: string }> {
  const origin = getAppOrigin();
  const link = `${origin}/admin/reset-password?purpose=${params.purpose}&token=${encodeURIComponent(params.rawToken)}`;
  const isInvite = params.purpose === "Invite";
  return sendTransactionalEmail({
    to: params.to,
    subject: isInvite
      ? "[UKM DAKAURI] Undangan Pengurus CMS — Atur Kata Sandi"
      : "[UKM DAKAURI] Pemulihan Kata Sandi Admin (Berlaku 60 Menit)",
    text: isInvite
      ? `Halo ${params.name},\n\nAnda diundang sebagai pengurus website UKM DAKAURI UPJ.\nAtur kata sandi Anda (berlaku 60 menit, satu kali pakai):\n${link}`
      : `Halo ${params.name},\n\nGunakan tautan berikut untuk mengatur ulang kata sandi Anda (berlaku 60 menit, satu kali pakai):\n${link}`,
    kind: isInvite ? "admin_invite" : "password_reset",
  });
}
