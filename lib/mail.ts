import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import { pool } from "./db";

export type AuthMailKind = "verification" | "recovery";

export async function sendAuthMail(
  recipient: string,
  kind: AuthMailKind,
  subject: string,
  body: string,
  textUrl: string,
) {
  if (process.env.MAIL_ADAPTER === "local") {
    await pool.query(
      "insert into local_mail(id,recipient,kind,subject,body) values($1,$2,$3,$4,$5)",
      [randomUUID(), recipient, kind, subject, `${body}\n\n${textUrl}`],
    );
    return { delivered: false, captureOnly: true };
  }
  if (process.env.MAIL_ADAPTER !== "smtp") {
    throw new Error("MAIL_ADAPTER is not configured");
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    } : undefined,
  });
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: recipient,
    subject,
    text: `${body}\n\n${textUrl}`,
  });
  return { delivered: true, captureOnly: false };
}
