import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { APP_NAME } from "./constants";

declare const process: { env: Record<string, string | undefined> };

// Send a generic email (booking notification, not OTP)
export const sendBookingEmail = internalAction({
  args: {
    to: v.string(),
    subject: v.string(),
    heading: v.string(),
    body: v.string(),
  },
  handler: async (_ctx, { to, subject, heading, body }) => {
    const apiUrl = process.env.VIKTOR_SPACES_API_URL;
    const projectName = process.env.VIKTOR_SPACES_PROJECT_NAME;
    const projectSecret = process.env.VIKTOR_SPACES_PROJECT_SECRET;

    if (!apiUrl || !projectName || !projectSecret) {
      console.error("App env not configured for email");
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/viktor-spaces/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_name: projectName,
          project_secret: projectSecret,
          to_email: to,
          subject: `${subject} - ${APP_NAME}`,
          html_content: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 500px; margin: 0 auto; padding: 24px;">
              <div style="text-align: center; margin-bottom: 24px;">
                <span style="font-size: 32px;">🎱</span>
                <h1 style="color: #333; margin: 8px 0 0; font-size: 20px;">${APP_NAME}</h1>
              </div>
              <h2 style="color: #333; font-size: 18px; margin-bottom: 16px;">${heading}</h2>
              <div style="color: #555; font-size: 14px; line-height: 1.6;">
                ${body}
              </div>
              <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
              <p style="color: #999; font-size: 11px; text-align: center;">
                This email was sent by ${APP_NAME}. If you have questions, contact us at the venue.
              </p>
            </div>
          `,
          text_content: `${heading}\n\n${body.replace(/<[^>]*>/g, "").replace(/&bull;/g, "•")}\n\n---\nThis email was sent by ${APP_NAME}`,
          email_type: "notification",
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("Failed to send booking email:", err);
      }
    } catch (e) {
      console.error("Email send error:", e);
    }
  },
});
