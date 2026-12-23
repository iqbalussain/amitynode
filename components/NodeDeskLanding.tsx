"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "../app/nodedesk/nodedesk.module.css";
import { whatsappLink } from "../lib/site";

const img = (n: string) => `/images/nodedesk/${n}.webp`;
const trial = whatsappLink("Hello Amity Node, I want the 15-day free trial of Node Desk ERP. Please share the next steps.");

const PIPELINE = [
  ["🧾", "Quotation", "Quote with items, discounts & VAT"],
  ["🚚", "Delivery Order", "One-click carry-forward, no re-typing"],
  ["🧮", "Tax Invoice", "Oman 5% VAT, 3-decimal OMR"],
  ["💳", "Payment / Receipt", "Bill-wise settlement, ageing updates"],
  ["🏛️", "VAT Return", "OTA Boxes 1–5 from real entries"],
  ["📊", "P&L / Balance Sheet", "Live, balanced double-entry books"],
];
const MODULES: [string, string][] = [
  ["▦", "Dashboard"], ["🧾", "Quotations"], ["🚚", "Delivery Notes"], ["🧮", "Tax Invoices"],
  ["↩️", "Credit Notes"], ["🛒", "Purchase Bills"], ["💸", "Direct Expenses"], ["💳", "Payments"],
  ["🧧", "Receipts"], ["⇄", "Contra"], ["📓", "Journal"], ["🏦", "Bank Reconciliation"],
  ["👥", "Customers"], ["🏭", "Suppliers"], ["🗂️", "Chart of Accounts"], ["📦", "Items & Stock"],
  ["🏗️", "Project Costing"], ["📅", "Day Book"], ["📚", "Voucher Registers"], ["📄", "Party SOA"],
  ["％", "VAT Filing"], ["📈", "Financial Reports"], ["🎛️", "Features (F11)"], ["💾", "Backup & Sync"],
];

function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); ob.disconnect(); } }, { threshold: 0.3 });
    ob.observe(el); return () => ob.disconnect();
  }, []);
  return { ref, inView };
}
function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    const t0 = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export default function NodeDeskLanding() {
  const charts = useInView<HTMLDivElement>();
  return (
    <main>
      <section className={styles.hero}><div className="wrap"><div className={styles.heroGrid}>
        <div>
          <span className={styles.badge}><i /> 15-day full-access free trial · No credit card</span>
          <h1 className={styles.h1}>Accounting that moves at <em>keyboard speed.</em></h1>
          <p className={styles.lead}>Node Desk ERP is a modern, cloud-synced double-entry accounting, inventory and Oman 5% VAT invoicing ERP for SMEs, contractors and trading companies — Tally-style F4–F9 speed with a clean, executive interface on Windows, Web and Mobile.</p>
          <div className={styles.cta}>
            <a className={`${styles.btn} ${styles.btnPrimary}`} href={trial} target="_blank" rel="noreferrer">Start free trial on WhatsApp</a>
            <Link className={`${styles.btn} ${styles.btnGhost}`} href="/nodedesk/documentation">Read documentation →</Link>
          </div>
          <div className={styles.ticks}><span>✓ Windows · Microsoft Store</span><span>✓ Web browser</span><span>✓ iPhone &amp; Android PWA</span><span>✓ Coming to Microsoft Store — ask on WhatsApp</span></div>
        </div>
        <div className={styles.frame}>
          <img src={img("dashboard")} alt="Node Desk ERP executive dashboard showing cash, profit margin, VAT position and recent vouchers" width={1024} height={576} fetchPriority="high" />
          <div className={`${styles.floatCard} ${styles.fc1}`}>Oman VAT 5%<small>OTA return ready</small></div>
          <div className={`${styles.floatCard} ${styles.fc2}`}>Debit = Credit<small>Checked before posting</small></div>
        </div>
      </div></div></section>

      <section className={styles.section}><div className="wrap">
        <span className={styles.kicker}>One connected pipeline</span>
        <h2 className={styles.h2}>From quotation to balance sheet — nothing re-typed.</h2>
        <p className={styles.sub}>Items, quantities, rates, discounts and VAT carry forward through every step. Post a voucher and your Day Book, party balance, stock, VAT return and financial reports update together.</p>
        <div className={styles.pipeline}>
          {PIPELINE.map(([icon, title, text]) => (
            <div className={styles.pipeNode} key={title}><div className={styles.pipeDot}>{icon}</div><b>{title}</b><span>{text}</span></div>
          ))}
        </div>

        <div className={`${styles.charts} ${charts.inView ? styles.inview : ""}`} ref={charts.ref}>
          <div className={styles.chartCard}><h3>Live business position</h3><div className={styles.bigNum}><Count to={24} /> modules</div>
            <div className={styles.bars}>{[38, 52, 44, 66, 58, 82, 100].map((h, i) => <div className={styles.bar} key={i} style={{ "--h": `${h}%` } as React.CSSProperties} />)}</div>
            <p>Cash, receivables, payables and profit — computed from posted vouchers, not spreadsheets.</p></div>
          <div className={styles.chartCard}><h3>Receivables vs payables</h3>
            <div className={styles.donut} style={{ "--p": charts.inView ? "63%" : "0%" } as React.CSSProperties}><i><Count to={63} suffix="%" /></i></div>
            <p>Party statements and overdue ageing (0–30, 31–60, 61–90, 90+ days) keep collections in view.</p></div>
          <div className={styles.chartCard}><h3>VAT without the month-end scramble</h3><div className={styles.bigNum}>5% <span style={{ fontSize: "1rem", color: "var(--muted)" }}>Oman VAT</span></div>
            <svg className={styles.lineSvg} viewBox="0 0 300 118" aria-hidden="true"><polyline className={styles.linePath} points="0,98 50,84 100,90 150,58 200,66 250,30 300,16" fill="none" stroke="#0b4fd8" strokeWidth="4" strokeLinecap="round" /><polyline points="0,108 50,100 100,102 150,84 200,88 250,62 300,50" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" opacity=".7" /></svg>
            <p>Output VAT, input VAT and net payable/refundable in OTA Boxes 1–5, ready to check and file.</p></div>
        </div>
      </div></section>

      <section className={styles.section} style={{ paddingTop: 0 }}><div className="wrap">
        <span className={styles.kicker}>24 modules, one launcher</span>
        <h2 className={styles.h2}>Everything an Oman SME needs. Nothing it doesn&apos;t.</h2>
        <div className={styles.modules}>{MODULES.map(([icon, name]) => <div className={styles.mod} key={name}><span>{icon}</span>{name}</div>)}</div>
        <div className={styles.feature}>
          <div className={styles.fText}><span className={styles.kicker}>Applications launcher</span><h2 className={styles.h2}>Find any module in seconds.</h2>
            <ul><li>Search across all 24 modules, grouped Overview · Sales · Purchases · Banking · Masters · Reports · System</li><li>Multi-company workspaces with CR No. and TRN shown per company</li><li>Same launcher on desktop and mobile</li></ul></div>
          <div className={styles.shot}><img src={img("launcher")} alt="Node Desk ERP applications launcher with 24 modules" loading="lazy" width={1024} height={576} /></div>
        </div>
        <div className={`${styles.feature} ${styles.rev}`}>
          <div className={styles.fText}><span className={styles.kicker}>Sales &amp; purchases</span><h2 className={styles.h2}>Quotation → DO → Tax Invoice.</h2>
            <ul><li>Per-line discount (% or flat OMR) plus overall discount; VAT on net taxable value</li><li>Direct Tax Invoice, Direct DO and Direct Purchase when no chain is needed</li><li>Credit &amp; debit notes linked to the original document</li><li>Clean A4 print/PDF with logo, CR No., VATIN, amount in words and signature blocks</li></ul></div>
          <div className={styles.shot}><img src={img("invoice")} alt="Node Desk ERP tax invoice screen with Oman 5% VAT calculation" loading="lazy" width={1024} height={576} /></div>
        </div>
        <div className={styles.feature}>
          <div className={styles.fText}><span className={styles.kicker}>Day Book &amp; statements</span><h2 className={styles.h2}>Every voucher, traceable.</h2>
            <ul><li>Filter by date, type, party, project or narration; drill into double-entry lines</li><li>Customer &amp; supplier statements (SOA) with overdue ageing</li><li>Admin-only deletion with reversal — audit trail keeps before/after snapshots</li></ul></div>
          <div className={styles.shot}><img src={img("daybook")} alt="Node Desk ERP day book and party statement register" loading="lazy" width={1024} height={576} /></div>
        </div>
        <div className={`${styles.feature} ${styles.rev}`}>
          <div className={styles.fText}><span className={styles.kicker}>Oman VAT &amp; reports</span><h2 className={styles.h2}>OTA return, Trial Balance, P&amp;L, Balance Sheet.</h2>
            <ul><li>VAT Return Boxes 1a, 1b, 2, 3, 4 &amp; 5 with output vs input VAT view</li><li>Live Trial Balance, Profit &amp; Loss and Balance Sheet (profit rolls into equity)</li><li>One-click CSV export and Print / Save as PDF</li></ul></div>
          <div className={styles.shot}><img src={img("vat")} alt="Node Desk ERP Oman 5% VAT return summary with OTA boxes" loading="lazy" width={1024} height={576} /></div>
        </div>
        <div className={styles.feature}>
          <div className={styles.fText}><span className={styles.kicker}>Inventory &amp; godowns</span><h2 className={styles.h2}>Stock you can trust, per location.</h2>
            <ul><li>Multi-godown tracking, stock groups, units of measure and reorder alerts</li><li>Live stock valuation in OMR with batch/expiry tracking and transfers</li><li>Deletion guard: items with transactions can&apos;t be removed by accident</li></ul></div>
          <div className={styles.shot}><img src={img("stock")} alt="Node Desk ERP items, stock and godowns with valuation and low-stock alerts" loading="lazy" width={1024} height={576} /></div>
        </div>
        <div className={`${styles.feature} ${styles.rev}`}>
          <div className={styles.fText}><span className={styles.kicker}>Mobile PWA</span><h2 className={styles.h2}>Your books in your pocket.</h2>
            <ul><li>Installable on iPhone &amp; Android — same live company data as desktop</li><li>Stacked mobile cards, numeric keypads, sticky Save/PDF bar</li><li>Check balances, approve and follow up from site or home</li></ul></div>
          <div className={styles.phoneWrap}><div className={styles.phone}><img src={img("mobile")} alt="Node Desk ERP mobile applications launcher" loading="lazy" width={390} height={844} /></div></div>
        </div>
      </div></section>

      <section className={styles.section} style={{ paddingTop: 0 }}><div className="wrap">
        <span className={styles.kicker}>Who it&apos;s for</span><h2 className={styles.h2}>Built for Oman businesses that move fast.</h2>
        <div className={styles.grid3}>
          {[["🏗️", "Contracting & construction", "Project-wise costing, site expenses, delivery orders, progress invoicing and party tracking."],
            ["📦", "Trading, wholesale & retail", "Multi-godown stock, quick billing, discounts, supplier bills and live receivables/payables."],
            ["💼", "Services & consultancies", "Fast quotations, PDF sharing, tax invoices and clean expense logging."],
            ["🧮", "Accountants & bookkeepers", "3-decimal OMR, CR/VATIN headers, OTA 5% VAT returns and balanced books."],
            ["🏢", "Multi-company owners", "Independent companies from one launcher with strict tenant isolation."],
            ["🔐", "Security & backups", "Admin / Accountant / Viewer roles, immutable audit trail, AES-256-GCM encrypted .ndb backups with SHA-256 tamper detection."]]
            .map(([i, t, d]) => <div className={styles.card} key={t}><div className={styles.ico}>{i}</div><h3>{t}</h3><p>{d}</p></div>)}
        </div>
        <h2 className={styles.h2} style={{ marginTop: 52 }}>Keyboard-first, like the tools accountants love.</h2>
        <div className={styles.keys}>
          {[["F4", "Contra"], ["F5", "Payment"], ["F6", "Receipt"], ["F7", "Journal"], ["F8", "Sales"], ["F9", "Purchase"], ["Alt+G", "Go-To search"], ["Alt+C", "Quick item"], ["Ctrl+↑/↓", "Scroll vouchers"], ["Esc", "Back"]]
            .map(([k, v]) => <span className={styles.key} key={k}><kbd>{k}</kbd>{v}</span>)}
        </div>
        <div className={styles.docLinks}>
          <Link href="/nodedesk/documentation">📖 Documentation</Link>
          <Link href="/node-desk-privacy">🔒 Privacy Policy</Link>
          <Link href="/nodedesk/terms">📜 Terms of Service</Link>
          <a href="mailto:iqbalussain@gmail.com">✉️ iqbalussain@gmail.com</a>
        </div>
        <div className={styles.ctaBand} style={{ marginTop: 44 }}>
          <h2 className={styles.h2} style={{ color: "#fff" }}>Try Node Desk ERP free for 15 days.</h2>
          <p>Full access, no credit card. After the trial your data stays safe in read-only mode until you renew — subscription price confirmed with Amity Node, no surprises.</p>
          <a className={`${styles.btn} ${styles.btnOrange}`} href={trial} target="_blank" rel="noreferrer">Start on WhatsApp · +968 78301334</a>
        </div>
      </div></section>
    </main>
  );
}
