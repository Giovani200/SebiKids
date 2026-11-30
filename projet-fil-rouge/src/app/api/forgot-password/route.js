import { NextResponse, after } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/app/models/User.model";
import { sendPasswordResetEmail } from "@/lib/email";
import { forgotPasswordSchema, parseJsonBody } from "@/server/validation";

const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;

async function issueResetLink(email) {
  await connectDB();
  const resetToken = crypto.randomBytes(32).toString("hex");
  const user = await User.findOneAndUpdate(
    { email },
    {
      resetPasswordToken: crypto.createHash("sha256").update(resetToken).digest("hex"),
      resetPasswordExpires: Date.now() + RESET_TOKEN_TTL_MS,
    }
  );
  if (user) await sendPasswordResetEmail(email, resetToken);
}

/**
 * Always returns the same response, and does all the account work (lookup,
 * token, email) after responding, so neither the message nor the response time
 * reveals whether an account exists.
 */
export const POST = async (req) => {
  const { data, errorResponse } = await parseJsonBody(req, forgotPasswordSchema);
  if (errorResponse) return errorResponse;

  after(() => issueResetLink(data.email).catch((error) => console.error("Password reset failed:", error)));

  return NextResponse.json({ message: "Si un compte existe pour cet email, un lien de réinitialisation a été envoyé." });
};
