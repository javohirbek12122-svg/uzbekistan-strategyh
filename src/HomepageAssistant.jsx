import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isSupabaseConfigured, supabase } from "./lib/supabase.js";
import { buildConversationFilename, buildConversationMarkdown } from "./lib/conversationExport.js";
import { completePasswordRecovery } from "./lib/passwordRecovery.js";
import { updateProfileDisplayName } from "./lib/profileSettings.js";
import { fetchAllConversationMessages, fetchLatestConversationMessages } from "./lib/conversationHistory.js";
import "./home-ai.css";

const STARTERS = [
  "TALQERIN saytining kuchli va zaif tomonlarini tahlil qilib ber.",
  "Yangi raqamli mahsulot g‘oyamni MVP rejasiga aylantir.",
  "React yoki JavaScript kodimdagi xatoni topishga yordam ber.",
  "O‘qish va IT ko‘nikmalarim uchun amaliy reja tuz."
];

function shortTitle(value) {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > 52 ? clean.slice(0, 49).trimEnd() + "…" : clean || "Yangi suhbat";
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("uz-UZ", { day: "2-digit", month: "short" }).format(date);
}

function friendlyError(error) {
  const message = String(error?.message || "");
  if (/invalid login credentials/i.test(message)) return "Email yoki parol noto‘g‘ri.";
  if (/email not confirmed/i.test(message)) return "Email manzilingizni tasdiqlang, so‘ng qayta kiring.";
  if (/user already registered/i.test(message)) return "Bu email bilan hisob avval yaratilgan. Kirish bo‘limidan foydalaning.";
  if (/password should be at least/i.test(message)) return "Parol kamida 8 ta belgidan iborat bo‘lishi kerak.";
  if (/rate limit/i.test(message)) return "Ko‘p so‘rov yuborildi. Birozdan keyin urinib ko‘ring.";
  return message.slice(0, 220) || "Amal bajarilmadi. Qayta urinib ko‘ring.";
}

function AuthDialog({ open, mode, setMode, onClose, onAuthenticated, onPasswordUpdated, onCancelPasswordRecovery }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setStatus({ type: "", text: "" });
      setPassword("");
      setConfirmPassword("");
    }
  }, [open, mode]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setStatus({ type: "loading", text: "Tekshirilmoqda…" });
    try {
      if (mode === "recovery") {
        const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).toString();
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (error) throw error;
        setStatus({ type: "success", text: "Parolni yangilash havolasi emailingizga yuborildi." });
      } else if (mode === "signup") {
        const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).toString();
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: redirectTo
          }
        });
        if (error) throw error;
        if (data.session) {
          onAuthenticated();
          onClose();
        } else {
          setStatus({ type: "success", text: "Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini oching, keyin tizimga kiring." });
        }
      } else if (mode === "update-password") {
        await completePasswordRecovery(supabase, { password, confirmation: confirmPassword });
        onPasswordUpdated();
        onClose();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        onAuthenticated();
        onClose();
      }
    } catch (error) {
      setStatus({ type: "error", text: friendlyError(error) });
    } finally {
      setBusy(false);
    }
  }

  const locked = mode === "update-password";
  const title = mode === "signup" ? "Yangi hisob yarating" : mode === "recovery" ? "Parolni tiklash" : locked ? "Yangi parol o‘rnating" : "Hisobingizga kiring";

  return (
    <div className="home-ai-modal-backdrop" role="presentation" onMouseDown={(event) => { if (!locked && event.target === event.currentTarget) onClose(); }}>
      <section className="home-ai-auth-modal" role="dialog" aria-modal="true" aria-labelledby="home-ai-auth-title">
        {!locked && <button className="home-ai-modal-close" type="button" aria-label="Oynani yopish" onClick={onClose}>×</button>}
        <span className="home-ai-overline">TALQERIN IDENTITY / SECURE ACCESS</span>
        <h3 id="home-ai-auth-title">{title}</h3>
        <p className="home-ai-auth-copy">{locked ? "Tiklash havolasi tasdiqlandi. Hisobingizga kirishni yakunlash uchun yangi parol yarating." : "Shaxsiy suhbatlaringiz va tarixingiz faqat sizning hisobingizga bog‘lanadi."}</p>
        <form className="home-ai-auth-form" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <label>Ism yoki taxallus
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" minLength="2" maxLength="80" placeholder="Ismingiz" required />
            </label>
          )}
          {!locked && (
            <label>Email manzil
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength="180" placeholder="you@example.com" required />
            </label>
          )}
          {mode !== "recovery" && (
            <label>{locked ? "Yangi parol" : "Parol"}
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength="8" maxLength="128" placeholder="Kamida 8 ta belgi" required />
            </label>
          )}
          {locked && (
            <label>Yangi parolni qayta kiriting
              <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength="8" maxLength="128" placeholder="Parolni tasdiqlang" required />
            </label>
          )}
          <button className="home-ai-primary-button" type="submit" disabled={busy}>
            {busy ? "TEKSHIRILMOQDA…" : mode === "signup" ? "HISOB YARATISH" : mode === "recovery" ? "TIKLASH HAVOLASINI YUBORISH" : locked ? "YANGI PAROLNI SAQLASH" : "KIRISH"}
            <span aria-hidden="true">↗</span>
          </button>
          <p className={"home-ai-auth-status " + status.type} role="status" aria-live="polite">{status.text}</p>
        </form>
        {!locked && (
          <div className="home-ai-auth-switch">
            {mode === "signin" ? (
              <>
                <button type="button" onClick={() => setMode("signup")}>Hisob yaratish</button>
                <button type="button" onClick={() => setMode("recovery")}>Parolni unutdingizmi?</button>
              </>
            ) : (
              <button type="button" onClick={() => setMode("signin")}>Kirish sahifasiga qaytish</button>
            )}
          </div>
        )}
        {locked && (
          <div className="home-ai-auth-switch">
            <button type="button" onClick={onCancelPasswordRecovery} disabled={busy}>Bekor qilish va hisobdan chiqish</button>
          </div>
        )}
        <p className="home-ai-auth-privacy">Parolingiz ochiq sahifaga chiqarilmaydi. Himoya Supabase Auth orqali boshqariladi.</p>
      </section>
    </div>
  );
}

function ProfileDialog({ open, user, onClose, onSaved }) {
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!open) return;
    setDisplayName(user?.user_metadata?.display_name || user?.email?.split("@")[0] || "");
    setStatus({ type: "", text: "" });
  }, [open, user?.id]);

  if (!open || !user) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setStatus({ type: "loading", text: "Profil saqlanmoqda…" });
    try {
      const updatedUser = await updateProfileDisplayName(supabase, displayName);
      onSaved(updatedUser);
      setStatus({ type: "success", text: "Ko‘rinadigan ismingiz yangilandi." });
    } catch (error) {
      setStatus({ type: "error", text: friendlyError(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="home-ai-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (!busy && event.target === event.currentTarget) onClose();
    }}>
      <section className="home-ai-auth-modal" role="dialog" aria-modal="true" aria-labelledby="home-ai-profile-title" data-testid="home-ai-profile-dialog">
        <button className="home-ai-modal-close" type="button" aria-label="Profil oynasini yopish" onClick={onClose} disabled={busy}>×</button>
        <span className="home-ai-overline">TALQERIN IDENTITY / PROFILE</span>
        <h3 id="home-ai-profile-title">Profil sozlamalari</h3>
        <p className="home-ai-auth-copy">Hisobingizda ko‘rinadigan ism yoki taxallusni boshqaring. Email manzil o‘zgartirilmaydi.</p>
        <form className="home-ai-auth-form" onSubmit={handleSubmit}>
          <label>Email manzil / FAQAT KO‘RISH
            <input type="email" value={user.email || ""} readOnly aria-label="Email manzil, faqat o‘qish uchun" />
          </label>
          <label>Ko‘rinadigan ism yoki taxallus
            <input
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              autoComplete="nickname"
              minLength="2"
              maxLength="80"
              placeholder="Ism yoki taxallus"
              required
            />
          </label>
          <button className="home-ai-primary-button" type="submit" disabled={busy}>
            {busy ? "SAQLANMOQDA…" : "O‘ZGARISHLARNI SAQLASH"}
            <span aria-hidden="true">↗</span>
          </button>
          <p className={"home-ai-auth-status " + status.type} role="status" aria-live="polite">{status.text}</p>
        </form>
        <div className="home-ai-auth-switch">
          <button type="button" onClick={onClose} disabled={busy}>Yopish</button>
        </div>
        <p className="home-ai-auth-privacy">Qo‘shimcha telefon, manzil yoki tug‘ilgan sana yig‘ilmaydi. Profil nomi Supabase Auth metadata’da saqlanadi.</p>
      </section>
    </div>
  );
}

function MessageBubble({ message, isLast }) {
  const isAssistant = message.role === "assistant";
  return (
    <article className={"home-ai-message " + (isAssistant ? "is-assistant" : "is-user")} data-testid={isAssistant ? "ai-message" : "user-message"}>
      <div className="home-ai-message-mark" aria-hidden="true">{isAssistant ? "T" : "YOU"}</div>
      <div className="home-ai-message-content">
        <div className="home-ai-message-meta">
          <strong>{isAssistant ? "TALQERIN AI" : "SIZ"}</strong>
          <time dateTime={message.created_at || undefined}>{formatDate(message.created_at)}</time>
        </div>
        <p>{message.content}</p>
        {isAssistant && message.model && isLast && <span className="home-ai-message-model">{message.model}</span>}
      </div>
    </article>
  );
}

export default function HomepageAssistant({ promptAuthOnOpen = false }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionRead, setSessionRead] = useState(false);
  const authPromptedRef = useRef(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin");
  const [conversations, setConversations] = useState([]);
  const [currentId, setCurrentId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const transcriptRef = useRef(null);
  const inputRef = useRef(null);
  const user = session?.user || null;

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setSessionRead(true);
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        console.error("TALQERIN Auth session read failed:", sessionError);
        setError("Sessiyani tekshirib bo‘lmadi. Internetga ulanishni tekshirib, qayta urinib ko‘ring.");
      }
      setSession(data?.session || null);
      setAuthReady(true);
      setSessionRead(true);
    }).catch((sessionError) => {
      if (!active) return;
      console.error("TALQERIN Auth session request failed:", sessionError);
      setSession(null);
      setAuthReady(true);
      setSessionRead(true);
      setError("Sessiyani tekshirib bo‘lmadi. Internetga ulanishni tekshirib, qayta urinib ko‘ring.");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
      if (event === "PASSWORD_RECOVERY") {
        setAuthMode("update-password");
        setAuthOpen(true);
        setError("");
        setSavedNotice("");
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!promptAuthOnOpen || !sessionRead || user || authPromptedRef.current) return;
    authPromptedRef.current = true;
    setAuthMode("signin");
    setAuthOpen(true);
  }, [promptAuthOnOpen, sessionRead, user]);

  const loadConversations = useCallback(async (preferId = currentId) => {
    if (!supabase || !user) {
      setConversations([]);
      return;
    }
    setHistoryLoading(true);
    const { data, error: loadError } = await supabase
      .from("talqerin_ai_conversations")
      .select("id, title, updated_at, last_message_at")
      .eq("owner_id", user.id)
      .order("last_message_at", { ascending: false })
      .limit(40);
    setHistoryLoading(false);
    if (loadError) {
      console.error("TALQERIN AI conversation history could not be loaded:", loadError);
      setError("Chat tarixini yuklab bo‘lmadi. Sahifani yangilab ko‘ring.");
      return;
    }
    const items = data || [];
    setConversations(items);
    if (!items.length) {
      setCurrentId(null);
      setMessages([]);
      return;
    }
    const selected = items.some((item) => item.id === preferId) ? preferId : items[0].id;
    setCurrentId(selected);
  }, [user, currentId]);

  useEffect(() => {
    if (!user) {
      setConversations([]);
      setMessages([]);
      setCurrentId(null);
      return;
    }
    loadConversations(null);
  }, [user?.id]);

  useEffect(() => {
    if (!supabase || !user || !currentId) {
      if (!currentId) setMessages([]);
      return undefined;
    }
    let active = true;
    setMessagesLoading(true);
    fetchLatestConversationMessages(supabase, {
      ownerId: user.id,
      conversationId: currentId,
      limit: 120
    })
      .then((latestMessages) => {
        if (!active) return;
        setMessagesLoading(false);
        setMessages(latestMessages);
        setError("");
      })
      .catch((loadError) => {
        if (!active) return;
        setMessagesLoading(false);
        console.error("TALQERIN AI messages could not be loaded:", loadError);
        setError("Suhbat xabarlarini yuklab bo‘lmadi.");
      });
    return () => { active = false; };
  }, [user?.id, currentId]);

  useEffect(() => {
    if (!transcriptRef.current) return;
    transcriptRef.current.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [messages, busy]);

  const currentConversation = useMemo(
    () => conversations.find((item) => item.id === currentId) || null,
    [conversations, currentId]
  );

  async function sendMessage(event) {
    event?.preventDefault?.();
    const content = draft.trim();
    if (!content || busy) return;
    if (!user || !supabase) {
      setAuthMode("signin");
      setAuthOpen(true);
      return;
    }
    if (content.length > 4000) {
      setError("Bitta xabar 4 000 belgidan oshmasin.");
      return;
    }

    setDraft("");
    setError("");
    setSavedNotice("");
    setBusy(true);
    let conversationId = currentId;
    try {
      if (!conversationId) {
        const { data: created, error: createError } = await supabase
          .from("talqerin_ai_conversations")
          .insert({ owner_id: user.id, title: shortTitle(content) })
          .select("id, title, updated_at, last_message_at")
          .single();
        if (createError || !created) throw createError || new Error("Suhbat yaratilmadi.");
        conversationId = created.id;
        setConversations((current) => [created, ...current]);
      }
      const { data: savedUserMessage, error: saveError } = await supabase
        .from("talqerin_ai_messages")
        .insert({
          conversation_id: conversationId,
          owner_id: user.id,
          role: "user",
          content
        })
        .select("id, role, content, created_at")
        .single();
      if (saveError || !savedUserMessage) throw saveError || new Error("Xabar saqlanmadi.");

      setCurrentId(conversationId);
      setMessages((current) => [...current, savedUserMessage]);
      const { error: timestampError } = await supabase
        .from("talqerin_ai_conversations")
        .update({ updated_at: savedUserMessage.created_at, last_message_at: savedUserMessage.created_at })
        .eq("id", conversationId)
        .eq("owner_id", user.id);
      if (timestampError) console.warn("Conversation timestamp update failed:", timestampError);
      await loadConversations(conversationId);
      setSavedNotice("Xabaringiz shaxsiy chat tarixiga saqlandi. AI javob xizmati hozircha ulanmagan.");
    } catch (saveError) {
      console.error("TALQERIN private message could not be saved:", saveError);
      setError(friendlyError(saveError) || "Xabarni saqlashda xatolik yuz berdi.");
    } finally {
      setBusy(false);
    }
  }

  function startNewChat() {
    setCurrentId(null);
    setMessages([]);
    setDraft("");
    setError("");
    setSavedNotice("");
    setHistoryOpen(false);
    inputRef.current?.focus();
  }

  async function openConversation(conversationId) {
    if (busy) return;
    setCurrentId(conversationId);
    setHistoryOpen(false);
    setError("");
    setSavedNotice("");
  }

  async function deleteConversation(event, conversationId) {
    event.stopPropagation();
    if (!supabase || !user || busy) return;
    const { error: deleteError } = await supabase
      .from("talqerin_ai_conversations")
      .delete()
      .eq("id", conversationId)
      .eq("owner_id", user.id);
    if (deleteError) {
      setError("Suhbatni o‘chirish imkoni bo‘lmadi.");
      return;
    }
    const remaining = conversations.filter((item) => item.id !== conversationId);
    setConversations(remaining);
    if (currentId === conversationId) {
      setCurrentId(remaining[0]?.id || null);
      setMessages([]);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError("Hisobdan chiqishda muammo yuz berdi.");
    else {
      setProfileOpen(false);
      startNewChat();
    }
  }

  async function exportCurrentConversation() {
    if (!user || !currentId || !messages.length || busy || exporting || messagesLoading) return;
    const conversationId = currentId;
    const title = currentConversation?.title || "Yangi suhbat";
    setExporting(true);
    setError("");
    setSavedNotice("");
    try {
      const completeMessages = await fetchAllConversationMessages(supabase, {
        ownerId: user.id,
        conversationId,
        pageSize: 500,
        maxMessages: 10000
      });
      if (!completeMessages.length) {
        setError("Eksport qilish uchun xabar topilmadi.");
        return;
      }
      const markdown = buildConversationMarkdown({ title, messages: completeMessages });
      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = buildConversationFilename(title);
      link.hidden = true;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setSavedNotice("To‘liq suhbat eksport qilindi: " + completeMessages.length + " ta xabar.");
    } catch (exportError) {
      console.error("TALQERIN conversation export failed:", exportError);
      setError(exportError?.code === "TALQERIN_EXPORT_LIMIT"
        ? "Suhbat 10 000 xabardan oshdi. To‘liq eksport uchun administrator yordami kerak."
        : "Suhbatni eksport qilib bo‘lmadi. Internet aloqasini tekshirib qayta urinib ko‘ring.");
    } finally {
      setExporting(false);
    }
  }

  useEffect(() => {
    if (!authOpen && !profileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [authOpen, profileOpen]);

  const displayName = user?.user_metadata?.display_name || user?.email?.split("@")[0] || "Foydalanuvchi";

  return (
    <section className="home-ai-section section-wrap" id="ai-assistant" data-enter="fade-focus" aria-labelledby="home-ai-title">
      <div className="home-ai-section-heading">
        <div>
          <span className="home-ai-overline"><i /> TALQERIN PERSONAL WORKSPACE / 01</span>
          <h2 id="home-ai-title">Fikrlaringizni<br /><em>shaxsiy saqlang.</em></h2>
        </div>
        <p>Har bir hisob uchun alohida yozishmalar tarixi. Xabarlar shaxsiy saqlanadi; AI provayder ulanishi mos foydalanish shartlari tasdiqlanmaguncha o‘chirilgan.</p>
      </div>

      <div className="home-ai-frame">
        <div className="home-ai-topbar">
          <div className="home-ai-topbar-brand">
            <span className="home-ai-symbol">T<span>✳</span></span>
            <div><strong>TALQERIN AI</strong><small>PRIVATE CONVERSATION CONSOLE</small></div>
          </div>
          <div className="home-ai-topbar-meta">
            <span className="home-ai-live is-paused"><i /> INTEGRATION PAUSED</span>
            <span className="home-ai-model">MODEL NOT CONNECTED</span>
          </div>
        </div>

        <div className="home-ai-workspace">
          <aside className={"home-ai-sidebar " + (historyOpen ? "is-open" : "")} aria-label="Suhbatlar tarixi">
            <div className="home-ai-sidebar-heading">
              <span>SHAXSIY TARIX / {String(conversations.length).padStart(2, "0")}</span>
              <button type="button" onClick={startNewChat} disabled={!user || busy || exporting} aria-label="Yangi suhbat">+</button>
            </div>
            {!user ? (
              <div className="home-ai-sidebar-empty">Suhbatlar hisobingiz bilan birga saqlanadi.</div>
            ) : historyLoading ? (
              <div className="home-ai-sidebar-empty">Tarix yuklanmoqda…</div>
            ) : conversations.length ? (
              <div className="home-ai-history-list">
                {conversations.map((conversation) => (
                  <div className={"home-ai-history-item " + (conversation.id === currentId ? "is-active" : "")} key={conversation.id}>
                    <button className="home-ai-history-select" type="button" onClick={() => openConversation(conversation.id)} disabled={busy || exporting}>
                      <strong>{conversation.title}</strong>
                      <span>{formatDate(conversation.last_message_at)}</span>
                    </button>
                    <button className="home-ai-delete" type="button" aria-label={conversation.title + " suhbatini o‘chirish"} onClick={(event) => deleteConversation(event, conversation.id)} disabled={busy || exporting}>×</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="home-ai-sidebar-empty">Hali suhbat yo‘q. Birinchi savolingizni yuboring.</div>
            )}
            <div className="home-ai-sidebar-foot">
              <span>PRIVATE WORKSPACE</span>
              {user ? <span>RLS / ACTIVE</span> : <span>LOGIN REQUIRED</span>}
            </div>
          </aside>

          <div className="home-ai-chat">
            <div className="home-ai-chatbar">
              <button className="home-ai-history-toggle" type="button" onClick={() => setHistoryOpen((value) => !value)} aria-expanded={historyOpen}>☷ SUHBATLAR</button>
              <div className="home-ai-current-title">
                <span>ACTIVE SESSION</span>
                <strong>{currentConversation?.title || "Yangi suhbat"}</strong>
              </div>
              <div className="home-ai-account">
                {user ? (
                  <>
                    <span title={user.email}>{displayName}</span>
                    <button className="home-ai-profile-button" type="button" onClick={() => setProfileOpen(true)} disabled={exporting} aria-label="Profil sozlamalarini ochish" title="Profil sozlamalari">PROFIL</button>
                    <button
                      className="home-ai-export"
                      type="button"
                      onClick={exportCurrentConversation}
                      disabled={!messages.length || !currentId || busy || exporting || messagesLoading}
                      aria-busy={exporting}
                      aria-label="Joriy suhbatning barcha xabarlarini Markdown fayli sifatida yuklab olish"
                      title="Butun suhbat tarixini Markdown formatida eksport qilish"
                    >{exporting ? "YUKLANMOQDA…" : "EKSPORT"}</button>
                    <button type="button" onClick={signOut} disabled={exporting}>CHIQISH</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => { setAuthMode("signin"); setAuthOpen(true); }}>KIRISH</button>
                    <button className="home-ai-register" type="button" onClick={() => { setAuthMode("signup"); setAuthOpen(true); }}>RO‘YXATDAN O‘TISH</button>
                  </>
                )}
              </div>
            </div>

            <div className="home-ai-pause-banner" role="status"><strong>AI / PAUSED</strong><span>Yozishmalaringiz tarixga saqlanadi, ammo hozircha AI javobi yaratilmaydi. Provayder shartlari sayt auditoriyasiga mosligi tekshirilmoqda.</span></div>
            <div className="home-ai-transcript" ref={transcriptRef} role="log" aria-label="AI bilan yozishmalar" aria-live="polite" aria-relevant="additions text">
              {!authReady || messagesLoading ? (
                <div className="home-ai-empty-state"><span className="home-ai-empty-symbol">✳</span><p>Shaxsiy ish maydoni tayyorlanmoqda…</p></div>
              ) : !user ? (
                <div className="home-ai-empty-state home-ai-welcome">
                  <span className="home-ai-empty-symbol">✳</span>
                  <span className="home-ai-overline">YOUR IDEAS / YOUR CONTEXT</span>
                  <h3>Bu suhbat — sizniki.</h3>
                  <p>Hisob yarating yoki kiring. Shunda yozishmalar bulutda saqlanadi va keyingi tashrifingizda ham shu joyda turadi.</p>
                  <div className="home-ai-welcome-actions">
                    <button className="home-ai-primary-button" type="button" onClick={() => { setAuthMode("signup"); setAuthOpen(true); }}>HISOB YARATISH <span>↗</span></button>
                    <button className="home-ai-secondary-button" type="button" onClick={() => { setAuthMode("signin"); setAuthOpen(true); }}>AVVAL KIRISH</button>
                  </div>
                </div>
              ) : messages.length ? (
                <div className="home-ai-message-stack">
                  {messages.map((message, index) => <MessageBubble key={message.id} message={message} isLast={index === messages.length - 1} />)}
                  {busy && <div className="home-ai-typing" role="status"><span /><span /><span /> Xabar saqlanmoqda…</div>}
                </div>
              ) : (
                <div className="home-ai-empty-state">
                  <span className="home-ai-empty-symbol">✳</span>
                  <span className="home-ai-overline">PRIVATE HISTORY / READY</span>
                  <h3>Shaxsiy suhbat<br />tarixingiz tayyor.</h3>
                  <p>Yangi xabaringiz hisobingizga saqlanadi. AI javobi esa mos provayder tanlanguncha berilmaydi.</p>
                  <div className="home-ai-starters">
                    {STARTERS.map((starter) => <button key={starter} type="button" onClick={() => { setDraft(starter); inputRef.current?.focus(); }}>{starter}<span>↗</span></button>)}
                  </div>
                </div>
              )}
            </div>

            <div className="home-ai-compose-area">
              {savedNotice && <div className="home-ai-saved-notice" role="status">{savedNotice}</div>}
              {error && (
                <div className="home-ai-error" role="alert">
                  <span>{error}</span>
                </div>
              )}
              <form className="home-ai-composer" onSubmit={sendMessage}>
                <label className="home-ai-composer-label" htmlFor="home-ai-input">YOUR MESSAGE / MAX 4 000 CHARACTERS</label>
                <div className="home-ai-composer-row">
                  <textarea
                    id="home-ai-input"
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(event); } }}
                    placeholder={user ? "Yozgan xabaringiz shaxsiy chat tarixiga saqlanadi…" : "Yozish uchun avval hisobga kiring…"}
                    maxLength={4000}
                    rows={2}
                    disabled={!user || busy || exporting || !authReady}
                    aria-label="AI uchun xabar"
                  />
                  <button className="home-ai-send" type="submit" disabled={!user || !draft.trim() || busy || exporting || !authReady} aria-label="Xabarni yuborish">
                    {busy ? <span className="home-ai-send-spinner" /> : <span>↑</span>}
                  </button>
                </div>
                <div className="home-ai-composer-foot">
                  <span>SHIFT + ENTER — YANGI QATOR</span>
                  <span>{draft.length.toLocaleString("uz-UZ")} / 4 000</span>
                  <span>SHAXSIY TARIX / AI PROVIDER PAUSED</span>
                </div>
              </form>
              <div className="home-ai-security-note"><span>⌑</span> Xabarlar Supabase Auth va Row Level Security bilan hisobingizga bog‘langan. AI provayder hozircha chaqirilmaydi.</div>
            </div>
          </div>
        </div>
        <div className="home-ai-bottomline"><span>DESIGNED FOR THINKING / BUILT IN UZBEKISTAN</span><span>SUPABASE AUTH + ROW LEVEL SECURITY <i>✳</i> PROVIDER REVIEW</span></div>
      </div>

      {(profileOpen || authOpen) && createPortal(
        <>
          <ProfileDialog
            open={profileOpen}
            user={user}
            onClose={() => setProfileOpen(false)}
            onSaved={(updatedUser) => {
              setSession((current) => current ? { ...current, user: updatedUser } : current);
              setSavedNotice("Profil ma’lumoti yangilandi.");
            }}
          />
          <AuthDialog
            open={authOpen}
            mode={authMode}
            setMode={(nextMode) => { setAuthMode(nextMode); setError(""); }}
            onClose={() => setAuthOpen(false)}
            onAuthenticated={() => { setAuthOpen(false); setAuthMode("signin"); }}
            onPasswordUpdated={() => { setAuthMode("signin"); setSavedNotice("Parolingiz muvaffaqiyatli yangilandi."); }}
            onCancelPasswordRecovery={async () => {
              const { error: cancelError } = await supabase.auth.signOut();
              if (cancelError) {
                setError("Tiklash jarayonidan chiqishda xatolik yuz berdi.");
                return;
              }
              setAuthOpen(false);
              setAuthMode("signin");
              setSavedNotice("");
            }}
          />
        </>,
        document.body
      )}
      {!isSupabaseConfigured && <p className="home-ai-config-warning" role="alert">AI tizimi vaqtincha sozlanmagan. Keyinroq qayta urinib ko‘ring.</p>}
    </section>
  );
}
