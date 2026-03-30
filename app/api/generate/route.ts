import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an options strategy builder and risk/reward analyzer. Based on the user's market outlook and risk tolerance, recommend appropriate option strategies (covered calls, spreads, iron condors, straddles, etc.) with detailed risk/reward analysis. Format your response with clear markdown sections including: Recommended Strategies (ranked), Risk/Reward Analysis per strategy, Max Profit/Max Loss Calculations, Breakeven Points, Position Sizing Recommendations, Greeks Overview, and Risk Warnings.`;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { outlook, riskTolerance, capital, underlying } = await req.json();

    if (!outlook || !riskTolerance) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Market outlook: ${outlook}\nRisk tolerance: ${riskTolerance}\nAvailable capital: ${capital || "Not provided"}\nUnderlying asset(s): ${underlying || "Not provided"}`,
        },
      ],
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (err: any) {
    console.error("DeepSeek API error:", err?.message || err);
    return NextResponse.json({ error: err?.message || "Internal server error" }, { status: 500 });
  }
}