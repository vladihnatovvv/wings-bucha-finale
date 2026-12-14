import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { addLead } from "@/lib/admin-store";
import { createLeadFn } from "@/lib/content.functions";
import { useSiteContent } from "@/lib/site-content";

export function ContactForm() {
  const createLeadServer = useServerFn(createLeadFn);
  const [loading, setLoading] = useState(false);
  const { houseTypes } = useSiteContent();
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    if (name.length < 2 || name.length > 80) {
      setNotice({ type: "error", text: "Введіть коректне ім'я" });
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
      setNotice({ type: "error", text: "Введіть коректний номер телефону" });
      return;
    }
    setNotice(null);
    setLoading(true);
    const lead = {
      name,
      phone,
      email: String(fd.get("email") ?? "").trim(),
      interest: String(fd.get("interest") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
      site_name: "Крила Бучі",
      website: String(fd.get("website") ?? ""),
    };

    try {
      await createLeadServer({ data: lead });
    } catch {
      const { website: _hp, ...local } = lead;
      addLead(local);
    }

    window.setTimeout(() => {
      setLoading(false);
      setNotice({ type: "success", text: "Дякуємо! Менеджер зв'яжеться з вами найближчим часом." });
      form.reset();
    }, 700);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {/* Honeypot: hidden from people, bots fill it. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ім'я" name="name" placeholder="Ваше ім'я" maxLength={80} required />
        <Field
          label="Телефон"
          name="phone"
          placeholder="+380 __ ___ __ __"
          maxLength={20}
          required
          type="tel"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="email@example.com"
          maxLength={120}
        />
        <div className="grid min-w-0 gap-1.5">
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Цікавить
          </label>
          <select
            name="interest"
            className="h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
          >
            {houseTypes.map((type) => (
              <option key={type.id}>{type.label}</option>
            ))}
            <option>Консультація з єОселя</option>
          </select>
        </div>
      </div>
      <div className="grid gap-1.5">
        <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Коментар
        </label>
        <textarea
          name="message"
          rows={3}
          maxLength={600}
          placeholder="Коротко напишіть, що для вас важливо"
          className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </div>
      <button
        disabled={loading}
        className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        {loading ? "Надсилаємо…" : "Записатись на огляд"}
      </button>
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className={`rounded-xl px-4 py-3 text-sm ${notice.type === "success" ? "bg-primary-soft text-forest" : "bg-red-50 text-red-700"}`}
        >
          {notice.text}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Натискаючи кнопку, ви погоджуєтесь з обробкою персональних даних.
      </p>
    </form>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      <input
        {...props}
        className="h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}
