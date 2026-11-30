import { NextResponse, after } from "next/server";
import { randomBytes } from "node:crypto";
import { storePasswordResetToken } from "@/server/users";
import { sendPasswordResetEmail } from "@/server/email";
import { forgotPasswordSchema, parseJsonBody } from "@/server/validation";

const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;

async function issueResetLink(email) {
  const resetToken = randomBytes(32).toString("hex");
  const accountExists = await storePasswordResetToken(email, resetToken, new Date(Date.now() + RESET_TOKEN_TTL_MS));
  if (accountExists) await sendPasswordResetEmail(email, resetToken);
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
