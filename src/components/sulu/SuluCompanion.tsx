import { useState, useRef, useEffect } from 'react';
import { keselamatanContent } from '@/data/keselamatanContent';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Loader2, Bot, User } from 'lucide-react';
import { useSudahGulir } from '@/hooks/useSudahGulir';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/services/api';
import RujukanDistress from '@/components/RujukanDistress';
import type { TingkatDistress } from '@/lib/distress';
import { hanyaPertolongan, pertolonganCadangan, pertolonganDari } from '@/lib/pertolongan';
import { useProvince } from '@/hooks/useProvince';
import { buildSuluContext } from '@/lib/buildSuluContext';

type Msg = { role: 'user' | 'assistant'; content: string };

const suggestedQuestions = [
  'Aku masih bingung mau mulai dari mana. Bantu aku pelan-pelan?',
  'Skill apa yang masuk akal aku kembangkan dulu?',
  'Bagaimana caranya aku menimbang pilihan ini tanpa terburu-buru?',
];

export function SuluCompanion() {
  const [open, setOpen] = useState(false);
  const kecil = useSudahGulir();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [distress, setDistress] = useState<TingkatDistress | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const province = useProvince();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  // L16: tombol "Tanya Sulu soal peran ini" di Desain Langkah membuka obrolan dengan pertanyaan terisi.
  useEffect(() => {
    const dengar = (e: Event) => {
      const teks = (e as CustomEvent<string>).detail;
      setOpen(true);
      if (typeof teks === "string" && teks.trim()) setInput(teks);
    };
    window.addEventListener("sulu:tanya", dengar);
    return () => window.removeEventListener("sulu:tanya", dengar);
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    setDistress(null);

    const userMsg: Msg = { role: 'user', content: text.trim() };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput('');
    setIsLoading(true);

    const ctx = buildSuluContext(province);

    let assistantSoFar = '';
    try {
      const resp = await api.careerChat(allMessages, {
        studentProfile: null,
        reflection: ctx.reflection,
        province: ctx.province,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(resp.status === 503 ? keselamatanContent.aiGalatIsi : (err.error || `Error ${resp.status}`));
      }
      // Penulis sendiri dalam bahaya: server menjawab dengan pertolongan saja.
      if (resp.headers.get('content-type')?.includes('application/json')) {
        const j = await resp.json().catch(() => null);
        const berhenti = hanyaPertolongan(j);
        if (berhenti) {
          setMessages(messages);
          setDistress(berhenti);
          return;
        }
      }
      if (!resp.body) throw new Error('No response body');

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const dampingi = pertolonganDari(parsed);
            if (dampingi) setDistress(dampingi);
            const content = parsed.candidates?.[0]?.content?.parts?.[0]?.text as string | undefined;
            if (content) {
              assistantSoFar += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === 'assistant') {
                  return prev.map((m, i) =>
                    i === prev.length - 1 ? { ...m, content: assistantSoFar } : m
                  );
                }
                return [...prev, { role: 'assistant', content: assistantSoFar }];
              });
            }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error('Sulu chat error:', e);
      toast({
        title: 'Gagal',
        description: e instanceof Error ? e.message : 'Coba lagi nanti.',
        variant: 'destructive',
      });
      if (!assistantSoFar) setDistress((d) => d ?? pertolonganCadangan(text));
      if (!assistantSoFar) setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div
            className="fixed bottom-6 right-6 z-50"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
          >
            <Button
              onClick={() => setOpen(true)}
              size="lg"
              aria-label="Tanya Sulu"
              className={cn('rounded-full h-12 px-4 gap-2 shadow-xl sm:h-14 sm:px-5', kecil && 'max-sm:w-12 max-sm:p-0')}
            >
              <MessageCircle className="w-5 h-5" />
              <span className={cn('font-medium', kecil && 'max-sm:hidden')}>Tanya Sulu</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-[60] w-full sm:w-[380px] sm:max-w-[calc(100vw-2rem)] h-[75vh] sm:h-[520px] max-h-[100vh] sm:max-h-[calc(100vh-6rem)] flex flex-col bg-card rounded-2xl border border-border shadow-2xl overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="text-sm font-heading font-bold text-foreground">Tanya Sulu</h3>
                  <p className="text-xs text-muted-foreground">Teman refleksi, bukan vonis.</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground text-center">
                    Halo. Ceritakan apa yang sedang kamu pikirkan. Aku di sini buat menemani, bukan menghakimi.
                  </p>
                  <div className="flex flex-col gap-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left text-xs px-3 py-2 rounded-lg border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={cn('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      'max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-muted text-foreground rounded-bl-md'
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}

              {messages.some((m) => m.role === 'assistant') && <p className="text-xs text-muted-foreground">{keselamatanContent.tulisanAI}</p>}
              {distress && <RujukanDistress tingkat={distress} onTutup={() => setDistress(null)} />}
              {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-3.5 py-2.5">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-border bg-card/80">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="flex gap-2"
              >
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ceritakan apa yang ada di pikiranmu..."
                  disabled={isLoading}
                  className="flex-1 text-sm bg-background"
                />
                <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
