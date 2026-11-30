import { NextResponse, type NextRequest } from "next/server";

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

interface InquiryPayload {
  name?: unknown;
  email?: unknown;
  service?: unknown;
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
    const service = typeof body.service === "string" ? body.service.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const locale = typeof body.locale === "string" ? body.locale.trim().toUpperCase() : "EN";

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ ok: false, code: "INVALID_NAME" }, { status: 400 });
    }

    if (!EMAIL_REGEX.test(email) || email.length > 180) {
      return NextResponse.json({ ok: false, code: "INVALID_EMAIL" }, { status: 400 });
    }

    if (message.length < 10 || message.length > 4000) {
      return NextResponse.json({ ok: false, code: "INVALID_MESSAGE" }, { status: 400 });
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

    const safeService = service || "General / Custom Request";
    const subject = `[ANYDO] ${safeService} — ${name}`;

    const textBody = [
      `New project inquiry from anydo.eu (${locale})`,
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${safeService}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#08090A; color:#F5F5F5; padding:28px; border-radius:12px;">
        <div style="border-bottom:1px solid #26282A; padding-bottom:14px; margin-bottom:20px;">
          <span style="color:#BEFF46; font-family:monospace; font-size:12px; letter-spacing:0.14em; text-transform:uppercase;">ANYDO.EU — NEW INQUIRY (${escapeHtml(locale)})</span>
          <h2 style="margin:8px 0 0; font-size:20px; color:#FFFFFF;">${escapeHtml(safeService)}</h2>
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:20px;">
          <tr>
            <td style="padding:6px 0; color:#A1A1AA; width:100px;">Name</td>
            <td style="padding:6px 0; color:#F5F5F5; font-weight:600;">${escapeHtml(name)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0; color:#A1A1AA;">Email</td>
            <td style="padding:6px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#BEFF46; text-decoration:none;">${escapeHtml(email)}</a></td>
          </tr>
          <tr>
            <td style="padding:6px 0; color:#A1A1AA;">Service</td>
            <td style="padding:6px 0; color:#F5F5F5;">${escapeHtml(safeService)}</td>
          </tr>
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
        text: textBody,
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

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ ok: false, code: "SERVER_ERROR" }, { status: 500 });
  }
}
