import { NextResponse } from "next/server";

export async function GET() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  
  return NextResponse.json({
    geminiConfigured: !!geminiKey,
    clerkConfigured: !!clerkKey,
    geminiKeyLength: geminiKey ? geminiKey.length : 0,
    clerkKeyLength: clerkKey ? clerkKey.length : 0,
  });
} 