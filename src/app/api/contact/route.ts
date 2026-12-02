import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { saveInquiry } from "@/lib/studio-projects";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getConfirmationCopy(locale: string, name: string) {
  const safeName = escapeHtml(name);
  if (locale === "RO") {
    return {
      subject: "Am primit solicitarea ta — ANYDO",
      eyebrow: "ANYDO.EU — CONFIRMARE",
      heading: `Mulțumesc, ${safeName}!`,
      intro:
        "Am primit brief-ul tău de proiect. Îl analizez personal și revin direct pe email în cel mai scurt timp (de obicei sub 24 de ore) cu un plan clar și o estimare.",
      summaryLabel: "Rezumatul solicitării tale",
      footer: "Dacă vrei să mai adaugi detalii, poți răspunde direct la acest email.",
    };
  }
  if (locale === "DE") {
    return {
      subject: "Ihre Projektanfrage ist eingegangen — ANYDO",
      eyebrow: "ANYDO.EU — BESTÄTIGUNG",
      heading: `Vielen Dank, ${safeName}!`,
      intro:
        "Ihre Projektanfrage ist bei mir eingegangen. Ich prüfe alles persönlich und melde mich in der Regel innerhalb von 24 Stunden direkt per E-Mail mit einer klaren Einschätzung.",
      summaryLabel: "Zusammenfassung Ihrer Anfrage",
      footer: "Wenn Sie noch etwas ergänzen möchten, antworten Sie einfach direkt auf diese E-Mail.",
    };
  }
  return {
    subject: "We received your project brief — ANYDO",
    eyebrow: "ANYDO.EU — CONFIRMATION",
    heading: `Thank you, ${safeName}!`,
    intro:
      "I received your project brief. I review every inquiry personally and will get back to you directly by email (typically within 24 hours) with a clear scope and estimate.",
    summaryLabel: "Your brief summary",
    footer: "If you want to add more details or links, simply reply directly to this email.",
  };
}

interface InquiryPayload {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  services?: unknown;
  service?: unknown;
  budget?: unknown;
  timeline?: unknown;
  message?: unknown;
  locale?: unknown;
  website?: unknown; // honeypot
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, code: "RATE_LIMITED" },
        { status: 429 }
      );
    }

    const body = (await request.json()) as InquiryPayload;

    // Honeypot: silently accept spam bots without sending email
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const company = typeof body.company === "string" ? body.company.trim().slice(0, 140) : "";
    const budget = typeof body.budget === "string" ? body.budget.trim().slice(0, 80) : "";
    const timeline = typeof body.timeline === "string" ? body.timeline.trim().slice(0, 80) : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const locale = typeof body.locale === "string" ? body.locale.trim().toUpperCase() : "EN";

    let servicesList: string[] = [];
    if (Array.isArray(body.services)) {
      servicesList = body.services
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 80))
        .slice(0, 12);
    } else if (typeof body.service === "string" && body.service.trim().length > 0) {
      servicesList = [body.service.trim().slice(0, 80)];
    }

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ ok: false, code: "INVALID_NAME" }, { status: 400 });
    }

    if (!EMAIL_REGEX.test(email) || email.length > 180) {
      return NextResponse.json({ ok: false, code: "INVALID_EMAIL" }, { status: 400 });
    }

    if (message.length < 10 || message.length > 4000) {
      return NextResponse.json({ ok: false, code: "INVALID_MESSAGE" }, { status: 400 });
    }

    // Persist inquiry in Redis/local store so it shows up in /admin/analytics Inbox
    try {
      await saveInquiry({
        id: crypto.randomUUID(),
        name,
        email,
        company,
        services: servicesList,
        budget,
        timeline,
        message,
        locale,
        status: "new",
        createdAt: Date.now(),
      });
    } catch (storeErr) {
      console.error("[contact] failed to persist inquiry:", storeErr);
    }

    const resendApiKey = (process.env.RESEND_API_KEY ?? "").trim();
    const toEmail =
      (process.env.INQUIRY_TO_EMAIL ?? "").trim() ||
      (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim() ||
      "contact@anydo.eu";
    const fromEmail =
      (process.env.INQUIRY_FROM_EMAIL ?? "").trim() || "ANYDO <onboarding@resend.dev>";

    if (!resendApiKey) {
      return NextResponse.json(
        { ok: false, code: "EMAIL_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const servicesSummary =
      servicesList.length > 0 ? servicesList.join(", ") : "Custom Request";
    const subject = `[ANYDO] ${servicesList[0] || "Project Brief"} — ${name}`;

    const textLines = [
      `New project brief from anydo.eu (${locale})`,
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      ...(company ? [`Company / Website: ${company}`] : []),
      `Services: ${servicesSummary}`,
      ...(budget ? [`Budget: ${budget}`] : []),
      ...(timeline ? [`Timeline: ${timeline}`] : []),
      "",
      "Project Details:",
      message,
    ];

    const detailRows = [
      { label: "Name", value: escapeHtml(name), bold: true },
      {
        label: "Email",
        value: `<a href="mailto:${escapeHtml(email)}" style="color:#BEFF46; text-decoration:none;">${escapeHtml(email)}</a>`,
      },
      ...(company ? [{ label: "Company", value: escapeHtml(company) }] : []),
      { label: "Services", value: escapeHtml(servicesSummary) },
      ...(budget ? [{ label: "Budget", value: escapeHtml(budget) }] : []),
      ...(timeline ? [{ label: "Timeline", value: escapeHtml(timeline) }] : []),
    ];

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#08090A; color:#F5F5F5; padding:28px; border-radius:12px;">
        <div style="border-bottom:1px solid #26282A; padding-bottom:14px; margin-bottom:20px;">
          <span style="color:#BEFF46; font-family:monospace; font-size:12px; letter-spacing:0.14em; text-transform:uppercase;">ANYDO.EU — PROJECT BRIEF (${escapeHtml(locale)})</span>
          <h2 style="margin:8px 0 0; font-size:20px; color:#FFFFFF;">${escapeHtml(servicesSummary)}</h2>
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
          ${detailRows
            .map(
              (row) => `
            <tr>
              <td style="padding:6px 0; color:#A1A1AA; width:110px; vertical-align:top;">${row.label}</td>
              <td style="padding:6px 0; color:#F5F5F5; ${row.bold ? "font-weight:600;" : ""}">${row.value}</td>
            </tr>`
            )
            .join("")}
        </table>
        <div style="background:#111214; border:1px solid #26282A; border-radius:10px; padding:16px;">
          <div style="color:#A1A1AA; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:8px;">Project Details</div>
          <div style="color:#E4E4E7; font-size:14px; line-height:1.65; white-space:pre-wrap;">${escapeHtml(message)}</div>
        </div>
      </div>
    `;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text: textLines.join("\n"),
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      const errorText = await resendRes.text();
      console.error("Resend API error:", resendRes.status, errorText);
      return NextResponse.json(
        { ok: false, code: "EMAIL_SEND_FAILED" },
        { status: 502 }
      );
    }

    // Send localized confirmation email to the client once a verified custom domain sender is configured
    const isCustomDomainSender = !fromEmail.toLowerCase().includes("resend.dev");
    if (isCustomDomainSender) {
      const copy = getConfirmationCopy(locale, name);
      const replyToAddress =
        (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim() || "contact@anydo.eu";

      const confirmHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#08090A; color:#F5F5F5; padding:28px; border-radius:12px;">
          <div style="border-bottom:1px solid #26282A; padding-bottom:14px; margin-bottom:20px;">
            <span style="color:#BEFF46; font-family:monospace; font-size:12px; letter-spacing:0.14em; text-transform:uppercase;">${copy.eyebrow}</span>
            <h2 style="margin:8px 0 0; font-size:22px; color:#FFFFFF;">${copy.heading}</h2>
          </div>
          <p style="color:#D4D6DE; font-size:14.5px; line-height:1.68; margin:0 0 20px;">${copy.intro}</p>
          <div style="background:#111214; border:1px solid #26282A; border-radius:10px; padding:16px; margin-bottom:20px;">
            <div style="color:#A1A1AA; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:8px;">${copy.summaryLabel}</div>
            <div style="color:#BEFF46; font-size:13px; font-weight:600; margin-bottom:8px;">${escapeHtml(servicesSummary)}</div>
            <div style="color:#C4C6CE; font-size:13.5px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(message)}</div>
          </div>
          <p style="color:#8A8E98; font-size:13px; line-height:1.6; margin:0;">${copy.footer}</p>
          <p style="color:#BEFF46; font-family:monospace; font-size:12px; margin:18px 0 0;">anydo.eu — Anything. Everything. Online.</p>
        </div>
      `;

      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            reply_to: replyToAddress,
            subject: copy.subject,
            html: confirmHtml,
          }),
        });
      } catch (err) {
        console.error("Client confirmation email error:", err);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ ok: false, code: "SERVER_ERROR" }, { status: 500 });
  }
}
