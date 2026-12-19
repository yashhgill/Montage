import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { eventTypes, services } from "../data/content";

// Every WhatsApp button on the site (hero, floating, service cards, contact) goes through this
// small "who are you?" step. It saves the visitor's details with a reference code, emails the
// team, and puts the same code in the WhatsApp message — so a chat that starts with "Ref MTG-7K2P"
// can be matched to the website enquiry. Visitors can also skip it and still reach WhatsApp.

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeRef = () => {
  const b = crypto.getRandomValues(new Uint8Array(5));
  return "MTG-" + Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("");
};

const SOURCE_BY_TESTID = {
  "hero-cta-whatsapp": "hero_whatsapp",
  "floating-whatsapp": "floating_whatsapp",
  "contact-phone": "contact_phone",
};

function describe(a) {
  const tid = a.getAttribute("data-testid") || "";
  let source = SOURCE_BY_TESTID[tid] || "website_whatsapp";
  let service = "";
  if (tid.startsWith("service-cta-")) {
    source = "service_whatsapp";
    const svc = services.find((s) => s.key === tid.slice("service-cta-".length));
    service = svc ? svc.title : "";
  }
  return { source, service };
}

function post(path, payload) {
  try {
    fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true }).catch(() => {});
  } catch { /* never block WhatsApp */ }
}

export default function EnquiryGate() {
  const [ctx, setCtx] = useState(null); // { url, text, source, service, ref }
  const [form, setForm] = useState({ name: "", phone: "", event_type: "", message: "" });
  const nameRef = useRef(null);

  // intercept wa.me links anywhere on the public site
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
      if (!a || a.hasAttribute("data-no-gate")) return;
      const path = window.location.pathname;
      if (path.startsWith("/admin") || path.startsWith("/photobooth")) return;
      e.preventDefault();
      e.stopPropagation();
      const u = new URL(a.href);
      const { source, service } = describe(a);
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem("mtg_contact") || "{}"); } catch { /* ignore */ }
      setForm((f) => ({ ...f, name: saved.name || f.name, phone: saved.phone || f.phone }));
      const ref = makeRef();
      post("/api/newsletter/click", { ref, action: "open", source, page: path, event_type: service });
      const next = { base: u.origin + u.pathname, text: u.searchParams.get("text") || "Hi Montage, I want to plan an event.", source, service, ref };
      if (a.closest('[role="dialog"]')) {
        // opened from inside the service sheet: close the sheet first (it traps focus), then show our box
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        setTimeout(() => setCtx(next), 380);
      } else {
        setCtx(next);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!ctx) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setCtx(null); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => nameRef.current && nameRef.current.focus(), 50);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; clearTimeout(t); };
  }, [ctx]);

  if (!ctx) return null;

  const open = (text) => window.open(`${ctx.base}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  const page = window.location.pathname;
  const tag = `(Ref ${ctx.ref} · via montageevents.my)`;

  const skip = () => {
    post("/api/newsletter/click", { ref: ctx.ref, action: "skip", source: ctx.source, page, event_type: ctx.service });
    open(`${ctx.text} ${tag}`);
    setCtx(null);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Please add your name"); return; }
    if (form.phone.replace(/[^0-9]/g, "").length < 8) { toast.error("Please add a valid phone number"); return; }
    try { localStorage.setItem("mtg_contact", JSON.stringify({ name: form.name.trim(), phone: form.phone.trim() })); } catch { /* ignore */ }
    const note = [ctx.service ? `Interested in: ${ctx.service}.` : "", form.message.trim()].filter(Boolean).join(" ");
    // save first (keepalive survives the tab switch), then open WhatsApp inside the same tap so it is never popup-blocked
    post("/api/newsletter/lead", {
      name: form.name.trim(), phone: form.phone.trim(), event_type: form.event_type || ctx.service,
      message: note, consent: true, source: ctx.source, page, ref: ctx.ref,
    });
    const parts = [ctx.text, `I'm ${form.name.trim()} (${form.phone.trim()}).`, form.event_type ? `Event: ${form.event_type}.` : "", form.message.trim(), tag].filter(Boolean).join(" ");
    open(parts);
    setCtx(null);
    setForm((f) => ({ ...f, event_type: "", message: "" }));
  };

  const input = "w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder:text-white/35 focus:border-neon-cyan focus:outline-none focus:ring-2 focus:ring-neon-cyan/40 transition-colors";
  const label = "text-[10px] uppercase tracking-[0.28em] font-bold text-white/55";

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6" style={{ pointerEvents: "auto" }} data-testid="enquiry-gate">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setCtx(null)} />
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="enq-title"
        className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/12 bg-gradient-to-br from-[#0E0E1A] via-[#0A0A14] to-[#10101E] p-6 sm:p-8 grid gap-4">
        <button type="button" onClick={() => setCtx(null)} aria-label="Close"
          className="absolute top-4 right-4 w-9 h-9 grid place-items-center rounded-full text-white/60 hover:text-white hover:bg-white/10">✕</button>
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] font-bold text-neon-lime">Chat with Montage</p>
          <h2 id="enq-title" className="mt-2 font-display font-black tracking-tighter text-2xl leading-tight">
            Quick details, then <span className="text-neon-gradient">WhatsApp</span>
          </h2>
          {ctx.service && <p className="mt-2 text-sm text-neon-cyan">Enquiring about: {ctx.service}</p>}
        </div>
        <label className="grid gap-1.5"><span className={label}>Your name</span>
          <input ref={nameRef} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="name" placeholder="Aiman" className={input} data-testid="enq-name" />
        </label>
        <label className="grid gap-1.5"><span className={label}>Phone / WhatsApp</span>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} type="tel" required autoComplete="tel" placeholder="+60 12-345 6789" className={input} data-testid="enq-phone" />
        </label>
        <label className="grid gap-1.5"><span className={label}>Type of event</span>
          <select value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className={input} data-testid="enq-event">
            <option value="" className="bg-[#0A0A14]">Choose (optional)</option>
            {eventTypes.map((t) => <option key={t} value={t} className="bg-[#0A0A14]">{t}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5"><span className={label}>Anything we should know? (optional)</span>
          <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={2} placeholder="Date, venue, guests…" className={input + " resize-y"} data-testid="enq-message" />
        </label>
        <button type="submit" data-testid="enq-submit"
          className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-neon-cyan text-black font-bold tracking-wide neon-glow-cyan hover:scale-[1.02] active:scale-[0.98] transition-transform">
          Continue to WhatsApp →
        </button>
        <button type="button" onClick={skip} data-testid="enq-skip" className="text-sm text-white/50 hover:text-white underline underline-offset-4">
          Skip, just open WhatsApp
        </button>
        <p className="text-[11px] leading-relaxed text-white/35">We only use your details to reply to this enquiry. Your WhatsApp message will include a reference code so we can match it to you.</p>
      </form>
    </div>
  );
}
