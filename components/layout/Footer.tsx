"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{
    type: "idle" | "error" | "saved";
    message?: string;
  }>({ type: "idle" });

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem("veron-journal-v1") || "[]") as string[];
      if (!existing.includes(cleaned)) {
        localStorage.setItem("veron-journal-v1", JSON.stringify([...existing, cleaned]));
      }
    } catch {
      // ignore storage unavailability
    }
    setEmail("");
    setStatus({
      type: "saved",
      message: "Added to your local Journal preference list.",
    });
  };

  return (
    <footer>
      <div>
        <div className="wordmark">VeRoN</div>
        <p>Virtual styling studio and contemporary tailored menswear.</p>
      </div>
      <div>
        <b>Shop</b>
        <Link href="/shop">Shop all</Link>
        <Link href="/new-arrivals">New arrivals</Link>
        <Link href="/look/aw26">Collections</Link>
        <Link href="/sale">Sale</Link>
      </div>
      <div>
        <b>Customer care</b>
        <Link href="/client-care#shipping">Shipping &amp; returns</Link>
        <Link href="/client-care#contact">Contact</Link>
        <Link href="/client-care#care">Care guide</Link>
        <Link href="/client-care#size-guide">Size guide</Link>
      </div>
      <div>
        <b>Journal</b>
        <p>Seasonal edits and atelier stories, delivered quietly.</p>
        <form className="email" onSubmit={handleSubscribe} noValidate>
          <label htmlFor="footer-journal-email" className="sr-only">
            Email address for VeRoN Journal
          </label>
          <input
            id="footer-journal-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status.type !== "idle") setStatus({ type: "idle" });
            }}
            placeholder="Your email address"
          />
          <button type="submit" aria-label="Subscribe to Journal">
            {status.type === "saved" ? <Check size={15} /> : "→"}
          </button>
        </form>
        {status.message && (
          <p
            className={`footer-form-msg ${status.type === "error" ? "is-error" : "is-saved"}`}
            role="status"
          >
            {status.message}
          </p>
        )}
      </div>
    </footer>
  );
}
