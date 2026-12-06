import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { z } from "zod";
import { buildSystemPrompt } from "@/lib/chat/knowledge";
import { findMentionedProductIds, getLocalReply } from "@/lib/chat/local-reply";
import type { Product } from "@/lib/catalog";
import { getProducts } from "@/lib/catalog-data";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(800),
      }),
    )
    .min(1)
    .max(20),
});

const RATE_LIMIT = 15;

function hasOpenAiKey(): boolean {
  const key = process.env.OPENAI_API_KEY ?? "";
  return key.startsWith("sk-") && !/x{6,}/i.test(key);
}

async function getAiReply(
  messages: { role: "user" | "assistant"; content: string }[],
  products: Product[],
): Promise<string | null> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.4,
    max_tokens: 400,
    messages: [{ role: "system", content: buildSystemPrompt(products) }, ...messages.slice(-10)],
  });

  return completion.choices[0]?.message?.content?.trim() || null;
}

export async function POST(req: NextRequest) {
  if (isRateLimited(`chat:${clientIp(req)}`, RATE_LIMIT)) {
    return NextResponse.json({ error: "Příliš mnoho dotazů. Zkuste to prosím za chvíli." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return NextResponse.json({ error: "Neplatný dotaz." }, { status: 400 });
  }

  const { messages } = parsed.data;
  const products = await getProducts();

  if (hasOpenAiKey()) {
    try {
      const text = await getAiReply(messages, products);
      if (text) {
        return NextResponse.json({ reply: text, productIds: findMentionedProductIds(text, products), source: "ai" });
      }
    } catch (error) {
      console.error("Chat AI error, používám vestavěného poradce:", error);
    }
  }

  const local = getLocalReply(messages[messages.length - 1].content, products);
  return NextResponse.json({ reply: local.text, productIds: local.productIds, source: "basic" });
}
