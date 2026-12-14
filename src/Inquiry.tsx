import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { inquiryMailto, inquiryRoutes, type Topic } from "./inquiryRoutes";
import s from "./App.module.css";

export type Inquire = (topic: Topic, example?: string) => void;

export function Inquiry({
  initialTopic,
  example,
  onClose,
}: {
  initialTopic: Topic;
  example?: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState(initialTopic);
  const [drafts, setDrafts] = useState<Partial<Record<Topic, string>>>(
    example
      ? {
          [initialTopic]: "I’m interested in a cohort like “" + example + "”. ",
        }
      : {},
  );
  const brief = drafts[topic] ?? "";
  const { recipient, prompt } = inquiryRoutes[topic];

  const [copy, setCopy] = useState("");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    if (!copy) return;
    const timeout = setTimeout(() => setCopy(""), 2400);
    return () => clearTimeout(timeout);
  }, [copy]);
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(recipient);
      setCopy("Copied");
    } catch {
      setCopy("Select the address to copy");
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className={s.inquiry}>
        <button
          className={s.close}
          onClick={() => ref.current?.close()}
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
        <h2 id="dialog-title">Get in touch</h2>
        <label>
          Topic
          <select
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value as Topic);
              setCopy("");
            }}
          >
            {Object.keys(inquiryRoutes).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Project details
          <textarea
            rows={4}
            value={brief}
            maxLength={650}
            placeholder={prompt}
            aria-describedby="privacy"
            onChange={(e) => setDrafts({ ...drafts, [topic]: e.target.value })}
          />
        </label>
        <p id="privacy">
          Leave out patient information. Review and send the draft in your email
          app.{" "}
          <a href="/privacy" target="_blank" rel="noopener">
            Privacy notice
          </a>
        </p>
        <a className={s.button} href={inquiryMailto(topic, brief)}>
          Open email draft
        </a>
        <div className={s.address}>
          {recipient}
          <button onClick={copyAddress} aria-label="Copy email address">
            <Icon name={copy === "Copied" ? "check" : "copy"} size={17} />
            <span aria-live="polite">{copy}</span>
          </button>
        </div>
        <a
          className={s.bookingLink}
          href="https://calendar.app.google/ZzBsJW8UTpTfVTHC6"
          target="_blank"
          rel="noreferrer"
        >
          Book a call
        </a>
      </div>
    </dialog>
  );
}
