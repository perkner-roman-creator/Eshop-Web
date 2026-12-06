"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { ChatIcon, CloseIcon, SendIcon, SparkleIcon } from "@/components/ui/icons";
import { setChatOpen, useChatOpen } from "@/lib/chat-store";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { formatPrice } from "@/lib/format";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  productIds?: string[];
}

const WELCOME: ChatMessage = {
  id: 0,
  role: "assistant",
  content:
    "Dobrý den! Jsem poradce FashionHub. Pomůžu vám s výběrem oblečení, velikostí, dopravou nebo vrácením zboží. Na co se chcete zeptat?",
};

const QUICK_QUESTIONS = [
  "Kolik stojí doprava?",
  "Jak mohu vrátit zboží?",
  "Poraďte mi s velikostí",
  "Doporučte mi bundu",
  "Co je ve slevě?",
];

export function ChatWidget() {
  const { getProduct } = useCatalog();
  const open = useChatOpen();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const userMessage: ChatMessage = { id: nextId.current++, role: "user", content };
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    setLoading(true);

    let reply: Omit<ChatMessage, "id">;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content: c }) => ({ role, content: c })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Chyba");
      reply = { role: "assistant", content: data.reply, productIds: data.productIds };
    } catch (error) {
      reply = {
        role: "assistant",
        content:
          error instanceof Error && error.message.startsWith("Příliš")
            ? error.message
            : "Omlouvám se, teď se mi nepodařilo odpovědět. Zkuste to prosím za chvíli znovu.",
      };
    }

    setMessages((current) => [...current, { ...reply, id: nextId.current++ }]);
    setLoading(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="animate-fade-in fixed bottom-5 right-5 z-40 flex h-14 items-center gap-3 rounded-full bg-ink px-5 text-ivory shadow-xl shadow-black/25 transition hover:bg-accent sm:bottom-6 sm:right-6"
        aria-label="Otevřít chat s poradcem"
      >
        <ChatIcon width={22} height={22} />
        <span className="hidden text-sm font-medium sm:inline">Potřebujete poradit?</span>
      </button>
    );
  }

  const showQuickQuestions = messages.length === 1;

  return (
    <section
      role="dialog"
      aria-label="Chat s poradcem"
      className="animate-fade-up fixed inset-x-3 bottom-3 z-40 flex h-[min(640px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-3xl border border-line bg-ivory shadow-2xl shadow-black/25 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-100"
    >
      <header className="flex items-center justify-between gap-3 bg-night px-5 py-4 text-cream">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent">
            <SparkleIcon width={20} height={20} />
          </span>
          <div>
            <p className="font-display text-lg leading-tight">Poradce FashionHub</p>
            <p className="flex items-center gap-1.5 text-xs text-cream/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online, odpovídá okamžitě
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setChatOpen(false)}
          className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-white/10"
          aria-label="Zavřít chat"
        >
          <CloseIcon width={20} height={20} />
        </button>
      </header>

      <div role="log" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.map((message) => (
          <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}>
            <p
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                message.role === "user"
                  ? "rounded-br-md bg-ink text-ivory"
                  : "rounded-bl-md border border-line bg-paper"
              }`}
            >
              {message.content}
            </p>
            {message.productIds?.map((id) => {
              const product = getProduct(id);
              if (!product) return null;

              return (
                <Link
                  key={id}
                  href={`/products/${product.slug}`}
                  className="flex w-full max-w-[85%] items-center gap-3 rounded-2xl border border-line bg-paper p-2 pr-4 transition hover:border-ink"
                >
                  <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: product.tint }}>
                    <ProductImage product={product} sizes="56px" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-medium">{product.name}</span>
                    <span className="text-stone">{formatPrice(product.price)}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        ))}

        {loading && (
          <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-4" aria-label="Poradce píše odpověď">
            {[0, 150, 300].map((delay) => (
              <span key={delay} className="h-2 w-2 animate-bounce rounded-full bg-stone/60" style={{ animationDelay: `${delay}ms` }} />
            ))}
          </div>
        )}

        {showQuickQuestions && (
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => send(question)}
                className="rounded-full border border-line bg-paper px-3.5 py-2 text-xs font-medium transition hover:border-ink"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-line bg-paper p-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={800}
          placeholder="Napište svůj dotaz…"
          aria-label="Váš dotaz"
          autoFocus
          className="min-w-0 flex-1 rounded-full border border-line bg-ivory px-4 py-3 text-sm outline-none transition focus:border-ink"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Odeslat"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-ivory transition hover:bg-accent disabled:opacity-40"
        >
          <SendIcon width={18} height={18} />
        </button>
      </form>
    </section>
  );
}
