"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot, kept empty by real users

  const send = trpc.contact.send.useMutation();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    send.mutate(
      { name, email, message, company },
      {
        onSuccess: () => {
          setName("");
          setEmail("");
          setMessage("");
        },
      }
    );
  }

  if (send.isSuccess) {
    return <p style={{ color: "var(--teal)", fontFamily: "IBM Plex Mono, monospace", fontSize: "0.85rem" }}>Message sent — thanks, I&apos;ll get back to you.</p>;
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 420 }}>
      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
        aria-hidden="true"
      />
      <div className="field">
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="field">
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label>Message</label>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} required />
      </div>
      <button type="submit" className="btn primary" disabled={send.isLoading} style={{ alignSelf: "flex-start" }}>
        {send.isLoading ? "Sending…" : "Send message"}
      </button>
      {send.isError && <p className="error-text">{send.error.message}</p>}
    </form>
  );
}
