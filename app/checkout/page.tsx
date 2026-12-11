"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore, type OrderReservation } from "@/store/orderStore";
import { ArrowUpRight, CheckCircle2, Info, Lock } from "lucide-react";

type FormValues = OrderReservation["customer"];

const INITIAL_FORM: FormValues = {
  email: "",
  phone: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function Checkout() {
  const { items, clearCart } = useCartStore();
  const createOrder = useOrderStore((s) => s.createOrder);

  const [form, setForm] = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderReservation | null>(null);

  const count = items.reduce((a, i) => a + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const updateField = (key: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (form.phone.trim().length < 7) nextErrors.phone = "Enter a contact number";
    if (!form.firstName.trim()) nextErrors.firstName = "First name is required";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required";
    if (!form.address.trim()) nextErrors.address = "Street address is required";
    if (!form.city.trim()) nextErrors.city = "City is required";
    if (!form.postalCode.trim()) nextErrors.postalCode = "Postal code is required";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const order = createOrder(form, items, subtotal);
    clearCart();
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <>
        <Header />
        <main className="commerce">
          <div className="checkout-confirmed">
            <CheckCircle2 size={28} strokeWidth={1.6} style={{ color: "var(--luxury)" }} />
            <span className="eyebrow">Atelier Reservation Saved · {confirmedOrder.id}</span>
            <h1 className="serif">Reservation confirmed.</h1>
            <p>
              Your wardrobe selection ({confirmedOrder.items.length}{" "}
              {confirmedOrder.items.length === 1 ? "line" : "lines"}, ₹
              {confirmedOrder.total.toLocaleString("en-IN")}) has been saved locally to your
              Atelier Profile for {confirmedOrder.customer.firstName}{" "}
              {confirmedOrder.customer.lastName}. No payment card was collected or charged.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
              <Link href="/account" className="button primary">
                View Atelier Profile <ArrowUpRight size={13} />
              </Link>
              <Link href="/shop" className="button">
                Return to Fitting Studio
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="checkout">
        <form onSubmit={handleSubmit} noValidate>
          <span className="eyebrow">Atelier Order Reservation</span>
          <h1 className="serif">A few final details.</h1>

          <div className="checkout-preview-notice" role="note">
            <Info size={14} />
            <span>
              Preview mode: no payment gateway is connected. Submitting saves your validated order
              reservation locally to your Atelier Profile without collecting card details.
            </span>
          </div>

          <section className="form">
            <h2>Contact Information</h2>
            <Field
              label="Email address"
              type="email"
              value={form.email}
              error={errors.email}
              onChange={(v) => updateField("email", v)}
            />
            <Field
              label="Phone number"
              type="tel"
              value={form.phone}
              error={errors.phone}
              onChange={(v) => updateField("phone", v)}
            />
          </section>

          <section className="form">
            <h2>Delivery Address</h2>
            <Field
              label="First name"
              value={form.firstName}
              error={errors.firstName}
              onChange={(v) => updateField("firstName", v)}
            />
            <Field
              label="Last name"
              value={form.lastName}
              error={errors.lastName}
              onChange={(v) => updateField("lastName", v)}
            />
            <Field
              label="Street address"
              value={form.address}
              error={errors.address}
              onChange={(v) => updateField("address", v)}
            />
            <Field
              label="City"
              value={form.city}
              error={errors.city}
              onChange={(v) => updateField("city", v)}
            />
            <Field
              label="State / Province"
              value={form.state}
              onChange={(v) => updateField("state", v)}
            />
            <Field
              label="Postal code"
              value={form.postalCode}
              error={errors.postalCode}
              onChange={(v) => updateField("postalCode", v)}
            />
            <Field
              label="Country"
              value={form.country}
              onChange={(v) => updateField("country", v)}
            />
          </section>

          <div style={{ marginTop: "24px" }}>
            <button
              type="submit"
              className="button primary"
              disabled={items.length === 0}
              style={{ width: "100%" }}
            >
              <Lock size={12} strokeWidth={1.8} />
              <span>
                {items.length === 0
                  ? "Add items to bag before reserving"
                  : `Confirm Preview Reservation · ₹${subtotal.toLocaleString("en-IN")}`}
              </span>
            </button>
          </div>
        </form>

        <aside className="order">
          <span className="eyebrow" style={{ marginBottom: "12px" }}>
            Order Review
          </span>
          {items.length === 0 && (
            <p style={{ marginBottom: "14px" }}>
              <span>Bag empty</span>
              <Link href="/shop" style={{ color: "var(--luxury)" }}>
                Browse Shop →
              </Link>
            </p>
          )}
          <p>
            <span>Selection</span>
            <strong>
              {count} item{count === 1 ? "" : "s"}
            </strong>
          </p>
          <p>
            <span>Subtotal</span>
            <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
          </p>
          <p>
            <span>Delivery</span>
            <span>Complimentary</span>
          </p>
          <hr />
          <h3>
            <span>Total</span>
            <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
          </h3>
        </aside>
      </main>
      <Footer />
    </>
  );
}

function Field({
  label,
  value,
  error,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  type?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="form-field-wrap">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        aria-invalid={Boolean(error)}
      />
      {error && <span className="form-error-msg">{error}</span>}
    </div>
  );
}
