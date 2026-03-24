import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2, Settings } from "lucide-react";
import avatarHijab from "@/assets/sitiket-avatar.png";
import avatarFemale from "@/assets/sitiket-avatar-female.png";
import avatarMale from "@/assets/sitiket-avatar-male.png";

type Message = { role: "user" | "assistant"; content: string };
type AvatarKey = "hijab" | "female" | "male";

const AVATARS: Record<AvatarKey, { src: string; label: string }> = {
  hijab: { src: avatarHijab, label: "Berhijab" },
  female: { src: avatarFemale, label: "Tidak Berhijab" },
  male: { src: avatarMale, label: "Laki-Laki" },
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sitiket-chat`;

const SitiketChat = () => {
  const [open, setOpen] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [avatarKey, setAvatarKey] = useState<AvatarKey>(() => {
    return (localStorage.getItem("sitiket-avatar") as AvatarKey) || "hijab";
  });
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hai! 👋 Aku Sitiket, asisten virtual Ditiketin. Ada yang bisa aku bantu?" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const avatar = AVATARS[avatarKey].src;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const selectAvatar = (key: AvatarKey) => {
    setAvatarKey(key);
    localStorage.setItem("sitiket-avatar", key);
    setShowAvatarPicker(false);
  };

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { role: "user", content: text };
    setInput("");
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    let assistantSoFar = "";

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!resp.ok || !resp.body) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || "Gagal menghubungi Sitiket");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      const upsertAssistant = (chunk: string) => {
        assistantSoFar += chunk;
        const content = assistantSoFar;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && prev.length > 1 && last.content !== messages[0]?.content) {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content } : m));
          }
          return [...prev, { role: "assistant", content }];
        });
      };

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") { streamDone = true; break; }
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: e.message || "Maaf, Sitiket sedang tidak tersedia. Coba lagi nanti ya! 😔" },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages]);

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-20 md:bottom-6 right-4 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-105 transition-transform active:scale-95"
          >
            <img src={avatar} alt="Sitiket" className="w-10 h-10 rounded-full object-cover" width={40} height={40} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 md:bottom-6 right-4 z-50 w-[340px] md:w-[380px] h-[480px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground shrink-0">
              <img src={avatar} alt="Sitiket" className="w-9 h-9 rounded-full border-2 border-white/30 object-cover" width={36} height={36} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">Sitiket</p>
                <p className="text-[10px] opacity-80">Asisten Virtual Ditiketin</p>
              </div>
              <button
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                title="Ganti avatar"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Avatar picker */}
            <AnimatePresence>
              {showAvatarPicker && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-border bg-muted/50"
                >
                  <div className="p-3">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Pilih tampilan Sitiket:</p>
                    <div className="flex gap-3 justify-center">
                      {(Object.keys(AVATARS) as AvatarKey[]).map((key) => (
                        <button
                          key={key}
                          onClick={() => selectAvatar(key)}
                          className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                            avatarKey === key
                              ? "bg-primary/10 ring-2 ring-primary/40"
                              : "hover:bg-muted"
                          }`}
                        >
                          <img
                            src={AVATARS[key].src}
                            alt={AVATARS[key].label}
                            className="w-12 h-12 rounded-full object-cover"
                            width={48}
                            height={48}
                            loading="lazy"
                          />
                          <span className="text-[10px] font-medium text-foreground">{AVATARS[key].label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                  {msg.role === "assistant" && (
                    <img src={avatar} alt="" className="w-7 h-7 rounded-full shrink-0 mt-1 object-cover" width={28} height={28} loading="lazy" />
                  )}
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && assistantNotStarted(messages) && (
                <div className="flex gap-2">
                  <img src={avatar} alt="" className="w-7 h-7 rounded-full shrink-0 mt-1 object-cover" width={28} height={28} loading="lazy" />
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="shrink-0 border-t border-border p-3">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tanya Sitiket..."
                  className="flex-1 bg-muted rounded-xl px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition-opacity active:scale-90 shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

function assistantNotStarted(messages: Message[]) {
  const last = messages[messages.length - 1];
  return last?.role === "user";
}

export default SitiketChat;
