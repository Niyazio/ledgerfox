import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Lenis from "lenis";
import { ArrowRight, BarChart3, BookOpen, Check, Download, FileText, Globe2, Landmark, Lock, Moon, Package, ShieldCheck, Sun } from "lucide-react";
import { InstallAppButton } from "../components/InstallApp";
import { Logo, ProductCredit, Wordmark } from "../components/Layout";
import "./landing.css";

/** The six product areas. `shot` is a real screen of the app (demo company) in public/landing. */
const FEATURES = [
  { icon: BookOpen, shot: "ledger", alt: "The journals screen, listing every posting with its number, status and amount", title: "Real double-entry ledger", body: "Every transaction posts a balanced journal. Posted entries are locked by the database itself; corrections are made with reversals, never silent edits." },
  { icon: FileText, shot: "sales", alt: "A GST tax invoice with CGST, SGST and the total", title: "Sales & purchases", body: "Quotations, orders, GST invoices, credit notes, bills, debit notes, partial payments, advances and printable documents." },
  { icon: Landmark, shot: "banking", alt: "The banking screen with imported statement lines", title: "Banking", body: "Import CSV bank statements, detect duplicates, get match suggestions and complete reconciliations with history." },
  { icon: Package, shot: "stock", alt: "The products and inventory screen with stock on hand and stock value", title: "Inventory & fixed assets", body: "Warehouses, transfers, adjustments, moving-average costing that reconciles to the ledger, and SLM/WDV depreciation." },
  { icon: BarChart3, shot: "reports", alt: "The profit and loss report for the financial year", title: "Reports that reconcile", body: "Trial balance, profit & loss, balance sheet, cash flow, ledgers, ageing, statements, GST summary and budgets — all from posted entries." },
  { icon: Globe2, shot: "currency", alt: "The invoice list with rupee and US dollar invoices together", title: "Multi-company, multi-currency", body: "Several businesses per login, company switching, roles, foreign-currency invoices with realised exchange differences." },
];
const SAFEGUARDS = [
  "Debits must equal credits — enforced in the database",
  "Posted entries are immutable; reversals are linked and audited",
  "Period locking stops back-dated changes",
  "Strict separation between companies and role-based permissions",
  "Append-only audit log of financial actions",
  "Full JSON data export for owners and administrators",
];
/** Worked example: a ₹10,000 sale with 18% GST inside the state. */
const JOURNAL = [
  { account: "Accounts receivable", dr: 11800, cr: 0 },
  { account: "Sales", dr: 0, cr: 10000 },
  { account: "Output CGST 9%", dr: 0, cr: 900 },
  { account: "Output SGST 9%", dr: 0, cr: 900 },
];
const FRAMES = 44;
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Smooth value at `t` through [time, value] stops. */
const along = (t: number, stops: [number, number][]) => {
  for (let i = 1; i < stops.length; i++) {
    const [a, x] = stops[i - 1], [b, y] = stops[i];
    if (t <= b) return x + (y - x) * ease(clamp((t - a) / (b - a)));
  }
  return stops[stops.length - 1][1];
};
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Everything that follows the scroll position. One animation frame loop, removed when the page is left. */
function useScrollMotion(root: React.RefObject<HTMLDivElement | null>, onStep: (i: number) => void) {
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; });
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const still = reducedMotion();
    let alive = true, raf = 0;

    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    el.querySelectorAll(".lp-up").forEach((n) => io.observe(n));

    // --- the film: 44 pictures of the 3D fox, drawn by scroll position
    const film = $(".lp-film"), cv = $<HTMLCanvasElement>(".lp-film canvas"), cx = cv.getContext("2d")!;
    const frames: (HTMLImageElement | undefined)[] = [];
    let W = 0, H = 0, cur = 0, last = -1;
    const paint = (force = false) => {
      const i = Math.round(cur);
      if (!force && i === last) return;
      let k = i;
      while (k > 0 && !frames[k]) k--;
      const im = frames[k];
      if (!im || !W) return;
      last = frames[i] ? i : -1;
      const t = i / (FRAMES - 1), tall = W / H < 1, cover = Math.max(1, (H * 1.6) / W);
      const z = tall ? along(t, [[0, 1.5], [0.36, 1.75], [0.62, 1.8], [1, 1.38]]) : cover * along(t, [[0, 0.8], [0.2, 1.1], [0.36, 1.2], [0.62, 1.08], [1, 1]]);
      const w = W * z, h = w / 1.6;
      const x = (W - w) / 2 + (tall ? 0 : W * along(t, [[0, 0.2], [0.3, 0.04], [0.5, 0], [1, 0]]));
      const y = tall ? H * along(t, [[0, 0.77], [0.3, 0.64], [0.62, 0.6], [1, 0.6]]) - h / 2 : (H - h) / 2 + H * along(t, [[0, 0.05], [0.25, 0], [0.62, 0.02], [1, 0.09]]);
      cx.clearRect(0, 0, W, H);
      cx.drawImage(im, x, y, w, h);
    };
    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
      cx.imageSmoothingQuality = "high";
      paint(true);
    };
    const load = (i: number) => new Promise<void>((done) => {
      if (!alive || frames[i]) return done();
      const im = new Image();
      im.onload = () => { frames[i] = im; if (alive && (last < 0 || i === Math.round(cur))) paint(true); done(); };
      im.onerror = () => done();
      im.src = `/landing/film/${String(i).padStart(2, "0")}.webp`;
    });
    // First picture, then every sixth, third and the rest, so scrolling works before all of them have arrived.
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    void load(0).then(async () => {
      if (still) return;
      for (const s of saver ? [6] : [6, 3, 1]) await Promise.all(Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i % s === 0 || i === FRAMES - 1).map(load));
    });
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    size();
    const stop = () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
    if (still) return stop;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lenis = fine ? new Lenis({ lerp: 0.1 }) : null;
    const show = (n: HTMLElement, o: number, y: number) => { n.style.opacity = String(o); n.style.visibility = o < 0.01 ? "hidden" : "visible"; n.style.transform = `translateY(${y}px)`; };
    const one = $(".lp-one"), mid = $(".lp-mid"), two = $(".lp-two");
    const say = $(".lp-say p"), words = [...say.querySelectorAll<HTMLElement>("span")];
    const show6 = $(".lp-show"), bar = $(".lp-bar i");
    const book = $(".lp-book"), rows = [...book.querySelectorAll<HTMLElement>("[data-row]")], beam = $(".lp-beam"), drT = $("[data-dr]"), crT = $("[data-cr]"), ok = $(".lp-ok");
    const band = $(".lp-band");
    let at = -1;
    const near = (r: DOMRect) => r.top < H * 1.1 && r.bottom > 0;
    const tick = (time: number) => {
      lenis?.raf(time);
      const vh = window.innerHeight;
      const f = film.getBoundingClientRect();
      if (f.bottom > -vh) {
        const p = clamp(-f.top / (f.height - H)), to = clamp(p / 0.93) * (FRAMES - 1);
        cur += (to - cur) * 0.18;
        if (Math.abs(to - cur) < 0.02) cur = to;
        paint();
        const a = clamp(p / 0.13);
        show(one, 1 - a, -50 * a);
        const m = ease(clamp((p - 0.24) / 0.07)) * (1 - ease(clamp((p - 0.45) / 0.07)));
        show(mid, m, 24 * (1 - m));
        const b = ease(clamp((p - 0.85) / 0.09));
        show(two, b, 30 * (1 - b));
      }
      const s = say.getBoundingClientRect();
      if (near(s)) { const q = clamp((vh * 0.86 - s.top) / (s.height + vh * 0.28)); words.forEach((w, i) => { w.style.opacity = String(0.15 + 0.85 * clamp(q * (words.length + 4) - i)); }); }
      const g = show6.getBoundingClientRect();
      if (near(g)) {
        const q = clamp(-g.top / (g.height - vh)), i = Math.min(FEATURES.length - 1, Math.floor(q * FEATURES.length));
        bar.style.transform = `scaleY(${q})`;
        if (i !== at) step.current((at = i));
      }
      const j = book.getBoundingClientRect();
      if (near(j)) {
        const q = clamp((vh * 0.82 - j.top) / (vh * 0.62));
        let dr = 0, cr = 0;
        JOURNAL.forEach((l, i) => { const u = ease(clamp(q * 4.6 - i)); dr += l.dr * u; cr += l.cr * u; rows[i].style.opacity = String(u); rows[i].style.transform = `translateX(${(1 - u) * -28}px)`; });
        drT.textContent = rupees(dr); crT.textContent = rupees(cr);
        beam.style.transform = `rotate(${(-9 * (dr - cr)) / 11800}deg)`;
        ok.classList.toggle("in", dr === cr && dr > 0);
      }
      const n = band.getBoundingClientRect();
      if (near(n)) { const q = 1 - ease(clamp((vh - n.top) / (vh * 0.8))); band.style.setProperty("--in", `${q * Math.min(window.innerWidth * 0.1, 150)}px`); band.style.setProperty("--rd", `${q * 40}px`); band.style.setProperty("--rise", `${q * 90}px`); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { stop(); lenis?.destroy(); };
  }, [root]);
}

export default function LandingPage({ brand, dark, toggle }: { brand: string; dark: boolean; toggle: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [still] = useState(reducedMotion);
  useScrollMotion(root, setActive);
  const goTo = (i: number) => {
    const s = root.current?.querySelector<HTMLElement>(".lp-show");
    if (s && !still) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + ((s.offsetHeight - window.innerHeight) * (i + 0.5)) / FEATURES.length, behavior: "smooth" });
  };
  const intro = `${brand} is a cloud accounting system for small and growing businesses: invoicing, purchases, expenses, banking, inventory, fixed assets and financial statements on a proper double-entry ledger. India GST support is built in; other countries use configurable tax codes.`;
  const link = "hidden rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--surface-2)]";
  const primary = "lp-btn bg-brand-700 text-white hover:bg-brand-800", secondary = "lp-btn border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]";
  return (
    <div ref={root} className={`lp ${still ? "lp-still" : ""}`}>
      <header className="lp-nav glass">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="text-lg"><Wordmark brand={brand} iconClass="h-8 w-8" /></span>
          <nav className="flex items-center gap-1 sm:gap-2">
            <button onClick={toggle} className="rounded-lg p-2 hover:bg-[var(--surface-2)]" aria-label="Toggle theme">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <InstallAppButton oneClickOnly className="hidden sm:inline-flex" />
            <Link to="/blog" className={`${link} md:inline-block`}>GST guides</Link>
            <Link to="/download" className={`${link} md:inline-block`}>Get the app</Link>
            <a href="/manual/Foxlator-User-Manual.pdf" target="_blank" rel="noreferrer" className={`${link} lg:inline-block`}>User manual</a>
            <a href="/login" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-[var(--surface-2)] sm:px-3">Sign in</a>
            <a href="/register" className="whitespace-nowrap rounded-lg bg-brand-700 px-3 py-2 text-sm font-medium text-white hover:bg-brand-800 sm:px-3.5">Create account</a>
          </nav>
        </div>
      </header>
      <main>
        <section className="lp-film" aria-label={brand}>
          <div className="lp-stage">
            <canvas role="img" aria-label="The Foxlator fox in 3D. Its calculator screen, plus and minus keys lift off, snap back, and the app opens behind it on a computer and a phone." />
            <div className="lp-one">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
                <Lock className="h-3.5 w-3.5 shrink-0" /> 30-day free trial · works offline · your data, exportable any time
              </p>
              <h1>Accounting software that keeps the books honest.</h1>
              <div className="lp-cta">
                <a href="/register" className={primary}>Get started</a>
                <Link to="/download" className={secondary}>Download for Windows / Mac</Link>
              </div>
            </div>
            <p className="lp-mid">Part fox.<br />Part calculator.</p>
            <h2 className="lp-two">All your books, on every screen.</h2>
          </div>
        </section>

        <section className="lp-say"><p>{intro.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p></section>

        <section className="lp-show" aria-label="Features">
          <div className="lp-pin">
            <div className="lp-shots">
              {FEATURES.map((f, i) => (
                <img key={f.shot} src={`/landing/${f.shot}.webp`} alt={f.alt} width={1440} height={900} loading="lazy" decoding="async" className={i === active ? "on" : i < active ? "was" : ""} aria-hidden={!still && i !== active} />
              ))}
            </div>
            <div className="lp-list">
              <span className="lp-bar" aria-hidden="true"><i /></span>
              {FEATURES.map((f, i) => (
                <div key={f.title} className={`lp-item ${i === active ? "on" : ""}`}>
                  <h2><button type="button" onClick={() => goTo(i)} aria-current={i === active ? "step" : undefined}><f.icon className="h-5 w-5 shrink-0" />{f.title}</button></h2>
                  <div className="lp-fold"><p>{f.body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-wrap lp-ledger">
          <div className="lp-up">
            <h2 className="lp-h">Both sides, every time.</h2>
            <p className="lp-p">You make the invoice. {brand} writes the journal behind it, and it cannot post until debits equal credits.</p>
            <div className="lp-scale" aria-hidden="true">
              <div className="lp-beam"><span>Debit</span><span>Credit</span></div>
              <div className="lp-post"><Logo className="h-16 w-16" /></div>
            </div>
          </div>
          <div className="lp-book card">
            <p className="lp-ex">Example: a ₹10,000 sale with 18% GST</p>
            <div className="lp-row lp-head"><span>Account</span><span>Debit</span><span>Credit</span></div>
            {JOURNAL.map((l) => (
              <div className="lp-row" data-row key={l.account}><span>{l.account}</span><span>{l.dr ? rupees(l.dr) : ""}</span><span>{l.cr ? rupees(l.cr) : ""}</span></div>
            ))}
            <div className="lp-row lp-total"><span>Total</span><span data-dr>{rupees(11800)}</span><span data-cr>{rupees(11800)}</span></div>
            <p className={`lp-ok ${still ? "in" : ""}`}><Check className="h-4 w-4" /> Balanced and ready to post</p>
          </div>
        </section>

        <section className="lp-band">
          <div className="lp-blue">
            <div className="lp-blue-in">
              <div>
                <h2 className="lp-h">At your desk or at the counter.</h2>
                <p className="lp-p">Windows, Mac, Linux, Android and the browser, with one account and the same books everywhere.</p>
                <div className="lp-cta">
                  <Link to="/download" className="lp-btn bg-white text-brand-800 hover:bg-brand-50"><Download className="h-4 w-4" />Get the app</Link>
                  <a href="/manual/Foxlator-User-Manual.pdf" target="_blank" rel="noreferrer" className="lp-btn border border-white/40 text-white hover:bg-white/10">User manual</a>
                </div>
              </div>
              <div className="lp-devices">
                <img className="lp-desk" src="/landing/dashboard.webp" alt="The Foxlator dashboard on a computer" width={1440} height={900} loading="lazy" decoding="async" />
                <img className="lp-phone" src="/landing/phone.webp" alt="The Foxlator dashboard on a phone" width={585} height={1266} loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </section>

        <section className="lp-wrap lp-two-col">
          <div className="card lp-card lp-up">
            <h2 className="lp-h3"><ShieldCheck className="h-6 w-6 text-brand-700 dark:text-brand-300" /> Built-in safeguards</h2>
            <ul className="lp-ticks">{SAFEGUARDS.map((s, i) => <li key={s} style={{ transitionDelay: `${i * 90 + 150}ms` }}><Check className="h-4 w-4" />{s}</li>)}</ul>
          </div>
          <div className="card lp-card lp-up">
            <h2 className="lp-h3">What it is — and isn’t</h2>
            <ul className="lp-plain">
              <li>Runs on free-tier cloud infrastructure. Free tiers have daily usage limits and no uptime guarantee.</li>
              <li>GST invoices, CGST/SGST/IGST and a GST summary are supported. GSTR-1, GSTR-3B, e-invoice and e-way bill files are prepared for you to upload; {brand} does <strong>not</strong> file or generate them on the government portals.</li>
              <li>Rule-based suggestions (categories, duplicate bills, unusual amounts, bank matches) — no paid AI service, and nothing is posted without a person.</li>
              <li>Not certified by any tax authority or standards body. Review reports with your accountant.</li>
            </ul>
          </div>
          <Link to="/blog" className="card lp-card lp-guide lp-up"><span><b>GST guides</b><span className="muted">Plain-English help with invoices, returns, input tax credit and HSN codes.</span></span><ArrowRight className="h-5 w-5" /></Link>
        </section>

        <section className="lp-end lp-up">
          <Logo className="h-20 w-20" />
          <h2 className="lp-h">Try it with your own numbers.</h2>
          <p className="lp-p">Every feature, free for 30 days.</p>
          <div className="lp-cta"><a href="/register" className={primary}>Create account</a><a href="/login" className={secondary}>Sign in</a></div>
        </section>
      </main>
      <footer className="border-t border-[var(--border)] px-4 py-8 text-center text-xs muted">{brand} · Open-source accounting · Amounts are stored as exact integers, never floating point. · <Link to="/download" className="underline">Download</Link> · <Link to="/blog" className="underline">GST guides</Link> · <Link to="/terms" className="underline">Terms</Link> · <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/security" className="underline">Security</Link><ProductCredit className="mt-2" /></footer>
    </div>
  );
}
