import crypto from "crypto";
import nodemailer from "nodemailer";
import { getAppOrigin, isProduction } from "@/lib/env";

export interface OutboundEmail {
  to: string;
  subject: string;
  text: string;
  kind: "inbox_notification" | "admin_invite" | "password_reset";
  correlationId: string;
}

const MAIL_TIMEOUT_MS = 5000;

function getMailFrom(): string {
  return process.env.MAIL_FROM ?? "DAKAURI UPJ <noreply@example.invalid>";
}

type MailSink = (mail: OutboundEmail) => Promise<void>;

async function sendViaSmtp(mail: OutboundEmail): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) throw new Error("SMTP_HOST belum dikonfigurasi.");
  const port = Number(process.env.SMTP_PORT || "587");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT tidak valid.");
  }
  const user = process.env.SMTP_USER?.trim();

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Refuse to send a password over an unencrypted connection
    requireTLS: port !== 465 && Boolean(user),
    auth: user ? { user, pass: process.env.SMTP_PASS ?? "" } : undefined,
    connectionTimeout: MAIL_TIMEOUT_MS,
    greetingTimeout: MAIL_TIMEOUT_MS,
    socketTimeout: MAIL_TIMEOUT_MS,
  });
  try {
    await transport.sendMail({
      from: getMailFrom(),
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
    });
  } finally {
    transport.close();
  }
}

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

  const provider = (process.env.MAIL_PROVIDER ?? "console").trim().toLowerCase();

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY belum dikonfigurasi.");
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MAIL_TIMEOUT_MS);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getMailFrom(),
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

  if (provider === "smtp") {
    await sendViaSmtp(payload);
    return { delivered: true, correlationId };
  }

  if (provider !== "console") {
    throw new Error(`MAIL_PROVIDER "${provider}" tidak dikenal.`);
  }

  // Nothing leaves the server in console mode, so production must not report success
  if (isProduction()) {
    throw new Error("MAIL_PROVIDER=console tidak mengirim email di produksi.");
  }

  // Local development only: print the message so the invite or reset link can be opened
  console.info(
    `[email dev, tidak dikirim] ${payload.subject}\nKepada: ${payload.to}\n${payload.text}\n`
  );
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
