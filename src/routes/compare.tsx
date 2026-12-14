import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Plus, Scale, X } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingContacts } from "@/components/site/FloatingContacts";
import { Toaster } from "@/components/ui/sonner";
import { fmtHousePrice, fmtUahAmount, fmtUsd, getHousePriceUah, type House } from "@/lib/houses";
import { useCompare } from "@/hooks/use-compare";
import { useSiteContent } from "@/lib/site-content";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Порівняння будинків — Wings Bucha" },
      {
        name: "description",
        content: "Порівняйте формати житла Wings Bucha поруч: площа, спальні, ціна та особливості.",
      },
      { property: "og:title", content: "Порівняння будинків — Wings Bucha" },
      {
        property: "og:description",
        content: "Зручне порівняння дуплексів, таунхаусів і котеджів Wings Bucha.",
      },
    ],
  }),
  component: ComparePage,
});

const ROWS: { label: string; get: (h: House) => string }[] = [
  { label: "Площа", get: (h) => `${h.area} м²` },
  { label: "Спальні", get: (h) => String(h.beds) },
  { label: "Санвузли", get: (h) => String(h.baths) },
  { label: "Поверхи", get: (h) => String(h.floors) },
  { label: "Ділянка", get: (h) => `${h.plot} сот` },
  { label: "Доступно", get: (h) => `${h.available} од.` },
  { label: "Ціна USD", get: (h) => fmtUsd(h.priceUsd) },
  { label: "Ціна UAH", get: (h) => fmtUahAmount(getHousePriceUah(h)) },
];

function ComparePage() {
  const { houses: allHouses } = useSiteContent();
  const { items: houses, hydrated, has, add, remove } = useCompare();
  const remaining = allHouses.filter((h) => !has(h.id));

  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <Header />
      <main className="pt-28 pb-24 md:pt-32">
        <div className="container-x">
          <Link
            to="/"
            hash="houses"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> До вибору формату
          </Link>

          <div className="mt-6 flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <Scale className="h-3.5 w-3.5" /> Порівняння
            </span>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              {houses.length === 0
                ? "Оберіть формати для порівняння"
                : `Порівнюємо ${houses.length} ${pluralFormats(houses.length)}`}
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              Додавайте будинки й порівнюйте їх характеристики поруч.
            </p>
          </div>

          {hydrated && houses.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-dashed border-border bg-card p-10 text-center">
              <p className="text-muted-foreground">
                Список порівняння порожній. Поверніться на головну й додайте варіанти.
              </p>
              <Link
                to="/"
                hash="houses"
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:shadow-[0_20px_40px_-15px_oklch(0.5_0.07_150/0.5)]"
              >
                Обрати будинки
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ) : (
            <div className="mt-12 overflow-x-auto pb-2 [--col:150px] [--label:92px] sm:[--col:200px] sm:[--label:160px]">
              <div
                className="grid gap-3"
                style={{
                  width: `max(100%, calc(var(--label) + ${houses.length} * (var(--col) + 0.75rem)))`,
                  gridTemplateColumns: `var(--label) repeat(${Math.max(houses.length, 1)}, minmax(var(--col), 1fr))`,
                }}
              >
                <div className="sticky left-0 z-10 bg-background" />
                {houses.map((h) => (
                  <motion.div
                    key={h.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={h.img}
                        alt={h.name}
                        width={640}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-sm font-bold">{h.name}</div>
                      <div className="mt-1 text-sm font-semibold text-primary">
                        {fmtHousePrice(h)}
                      </div>
                    </div>
                    <button
                      onClick={() => remove(h.id)}
                      aria-label="Прибрати з порівняння"
                      className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}

                {ROWS.map((row, ri) => (
                  <CompareRow
                    key={row.label}
                    label={row.label}
                    values={houses.map((h) => row.get(h))}
                    delay={ri * 0.04}
                  />
                ))}
              </div>
            </div>
          )}

          {hydrated && houses.length > 0 && remaining.length > 0 && (
            <div className="mt-10 rounded-3xl border border-border bg-secondary/40 p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Додати ще
              </div>
              <button
                type="button"
                onClick={() => remaining.forEach((h) => add(h.id))}
                className="mt-3 text-sm font-semibold text-primary hover:underline"
              >
                Додати всі ({remaining.length})
              </button>
              <div className="mt-4 flex flex-wrap gap-3">
                {remaining.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => add(h.id)}
                    className="group inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                  >
                    <Plus className="h-4 w-4" />
                    {h.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hydrated && houses.length > 0 && (
            <div className="mt-10 flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground">
                Не визначились? Менеджер допоможе з вибором.
              </div>
              <Link
                to="/"
                hash="contact"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:shadow-[0_20px_40px_-15px_oklch(0.5_0.07_150/0.5)]"
              >
                Залишити заявку на консультацію
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <FloatingContacts />
      <Toaster position="top-center" richColors />
    </div>
  );
}

function pluralFormats(n: number) {
  const form = new Intl.PluralRules("uk").select(n);
  return form === "one" ? "формат" : form === "few" ? "формати" : "форматів";
}

function CompareRow({ label, values, delay }: { label: string; values: string[]; delay: number }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay }}
        className="sticky left-0 z-10 flex items-center bg-background text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs"
      >
        {label}
      </motion.div>
      {values.map((v, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + 0.05 + i * 0.04 }}
          className="flex items-center rounded-xl bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground"
        >
          {v}
        </motion.div>
      ))}
    </>
  );
}
