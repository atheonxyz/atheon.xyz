import { useEffect, useRef, useState } from "react";
import { Arrow, Icon } from "./Icons";
import { Inquiry, type Inquire } from "./Inquiry";
import { email, inquiryMailto, type Topic } from "./inquiryRoutes";
import { Story } from "./Story";
import { Study } from "./Study";
import { Data } from "./Data";
import { History } from "./History";
import { Work } from "./Work";
import s from "./App.module.css";

const questions = [
  [
    "How do you compare two model versions?",
    "Both versions see the same records in the order they became available. We score each answer against the evidence at that point and show where the new version improved, repeated a mistake or introduced a new one.",
  ],
  [
    "What does an evaluation pilot include?",
    "We start with one task and agree on the cases, decision points and scoring rules. The pilot report compares the runs, identifies failures and links each score to the record that supports it.",
  ],
  [
    "What’s included in a patient history?",
    "You choose the time window and the records you need. A history can span the first consultation, tests, diagnosis, treatment and follow-up. Before a pilot, we check which records the hospital can link and flag any gaps.",
  ],
  [
    "Which records can I request?",
    "We welcome requests across medical specialties. Tell us what your model needs to learn, which patients to include and what follow-up you need. We’ll confirm availability with each institution.",
  ],
  [
    "Can we license a dataset on its own?",
    "Yes. Send the case criteria, file formats, approximate volume and intended use. We’ll check feasibility and permissions with the institution before agreeing on a pilot.",
  ],
  [
    "Can we evaluate a model on an independent cohort?",
    "You can request cases from a different hospital, time period or device type. We’ll agree on how to exclude training patients, what the model can see at each step and how to score its answers.",
  ],
  [
    "How do you handle privacy and licensing?",
    "The institution reviews the project and the intended use. Before any records change hands, we agree on required approvals, de-identification, access controls, retention and licensing terms. Please keep all patient information out of initial inquiries.",
  ],
  [
    "Who can become a data partner?",
    "We welcome conversations with hospitals, diagnostic centers, specialty clinics, laboratories and research institutions. A description of your archive and approximate counts are enough for a first conversation.",
  ],
  [
    "How do we start a hospital collaboration?",
    "Start with record types, approximate counts and the follow-up period your team can assess. Together we define the recipient, proposed uses and commercial terms. Your institution reviews the scope, de-identification checks, transfer method and deletion requirements before deciding whether to proceed.",
  ],
];

function Brand() {
  return (
    <a className={s.brand} href="#top" aria-label="Atheon">
      <svg
        viewBox="0 0 200 200"
        width="28"
        height="28"
        fill="currentColor"
        aria-hidden="true"
      >
        <path opacity="0.9" d="M100 20 180 180H155L100 70 45 180H20Z" />
        <path opacity="0.7" d="M100 75 145 165H125L100 115 75 165H55Z" />
        <path opacity="0.5" d="M100 125 115 155H85Z" />
      </svg>
      <span>atheon</span>
    </a>
  );
}

function Header({ inquire }: { inquire: Inquire }) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const compactHeader = window.matchMedia("(max-width: 900px)");
    function onResize() {
      setMobile(compactHeader.matches);
      setOpen(false);
    }
    onResize();
    compactHeader.addEventListener("change", onResize);
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    onScroll();
    window.addEventListener("scroll", onScroll);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      compactHeader.removeEventListener("change", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  const contact = (
    <button
      className={s.navCta}
      onClick={() => {
        setOpen(false);
        inquire("General inquiry");
      }}
    >
      Get in touch
    </button>
  );
  return (
    <header
      ref={header}
      className={scrolled || open ? s.solid : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle.current?.focus();
          setOpen(false);
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <div className={s.wrap + " " + s.header}>
        <Brand />
        {mobile && contact}
        <button
          className={s.menu}
          ref={toggle}
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Toggle navigation"
          onClick={(e) => {
            // Safari doesn't focus buttons on click. Keep Escape and Tab in the menu.
            e.currentTarget.focus({ preventScroll: true });
            setOpen(!open);
          }}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
        <nav aria-label="Main" id="nav" className={open ? s.open : ""}>
          <a href="#history">Patient histories</a>
          <a href="#data">Data</a>
          <a href="#labs">What we do</a>
          <a href="#hospitals">For hospitals</a>
          <a href="#faq">FAQ</a>
        </nav>
        {!mobile && contact}
      </div>
    </header>
  );
}

function Hero({ inquire }: { inquire: Inquire }) {
  return (
    <section id="hero" className={s.hero} aria-label="Medical AI evaluations">
      <div className={s.wrap + " " + s.heroInner}>
        <div className={s.intro}>
          <h1>Test medical AI as cases unfold.</h1>
          <p>
            We link scans, notes, results and outcomes from the same patient
            over time. See where your model jumps to conclusions, misses new
            evidence or changes its answer for the right reasons.
          </p>
          <div className={s.actions}>
            <a href="#history" className={s.button}>
              See how it works
            </a>
            <button
              className={s.secondary}
              onClick={() => inquire("Clinical evaluation")}
            >
              Talk to us
            </button>
          </div>
        </div>
      </div>
      <Study />
    </section>
  );
}
function Hospitals({ inquire }: { inquire: Inquire }) {
  return (
    <section id="hospitals" tabIndex={-1} className={s.wrap + " " + s.partners}>
      <div className={s.copy}>
        <h2>Your institution sets the terms.</h2>
        <p>
          Tell us which records your team can link across visits. You decide who
          can use them, for what purpose and under which licensing terms.
        </p>
        <button
          className={s.button}
          onClick={() => inquire("Hospital partnership")}
        >
          Become a data partner
        </button>
        <a className={s.resourceLink} href="/briefs/hospitals.pdf">
          Hospital partnership guide (PDF) <Icon name="download" size={16} />
        </a>
      </div>
      <div className={s.faq} id="faq" tabIndex={-1}>
        <h2>Common questions</h2>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Icon name="plus" size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  useEffect(() => {
    // Let the browser place a fresh fragment instantly while the fonts load.
    // Animating that first scroll can land on the fallback font's layout.
    const { hash, pathname, search } = window.location;
    const demo =
      pathname === "/case" ||
      new URLSearchParams(search).get("demo") === "clinical-case";
    const id = hash.slice(1) || (demo ? "clinical-case" : "");
    const target = id && id !== "top" ? document.getElementById(id) : null;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      if (target && window.location.hash === hash) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: "instant" });
      }
      document.documentElement.setAttribute("data-smooth-scroll", "");
    });
    return () => {
      cancelled = true;
      document.documentElement.removeAttribute("data-smooth-scroll");
    };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-entered", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -5%" },
    );
    const reveal = [s.copy, s.faq];
    document
      .querySelectorAll(reveal.map((name) => "." + name).join(","))
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  const [request, setRequest] = useState<{
    initialTopic: Topic;
    initialBrief?: string;
  } | null>(null);
  const inquire: Inquire = (initialTopic, initialBrief) =>
    setRequest({ initialTopic, initialBrief });
  return (
    <>
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <div className={s.rails} aria-hidden="true" />
      <Header inquire={inquire} />
      <main id="main">
        <Hero inquire={inquire} />
        <Story />
        <History />
        <Data inquire={inquire} />
        <Work />
        <Hospitals inquire={inquire} />
      </main>
      <footer>
        <div className={s.wrap}>
          <div className={s.footerLinks}>
            <Brand />
            <a href="#history">Patient histories</a>
            <a href="#data">Data</a>
            <a href="#labs">What we do</a>
            <a href="#hospitals">For hospitals</a>
            <a href="#faq">FAQ</a>
            <a href={inquiryMailto("General inquiry")}>
              {email} <Arrow angle={-45} size={16} />
            </a>
          </div>
          <div className={s.referenceLinks}>
            <div>
              <a href="/research/clinical-timeline">Research</a>
              <a href="/briefs/pilot.pdf">Pilot guide</a>
              <a href="/hiring">Careers</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
            </div>
            <div>
              <a href="https://www.linkedin.com/company/atheon-labs">
                LinkedIn
              </a>
              <a href="https://x.com/atheonxyz">X</a>
              <a href="https://github.com/atheonxyz">GitHub</a>
            </div>
          </div>
          <div className={s.legal}>
            <span>© {Math.max(2027, new Date().getFullYear())} Atheon</span>
            <a href="#top">
              Back to top <Arrow angle={-90} size={16} />
            </a>
          </div>
        </div>
      </footer>
      {request && <Inquiry {...request} onClose={() => setRequest(null)} />}
    </>
  );
}
