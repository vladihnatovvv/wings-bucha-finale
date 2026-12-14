import { AnimatePresence, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { getSocialLinks, hasValue } from "@/components/site/SocialLinks";
import { withMockContacts } from "@/lib/mock-contacts";
import { useSiteContent } from "@/lib/site-content";

type CompareItem = { id: string; name: string; img: string };

/**
 * Компактна плаваюча панель порівняння в правому нижньому куті.
 * Якщо є віджет контактів (FloatingContacts), стає ліворуч від нього.
 */
export function CompareBar({ items, onClear }: { items: CompareItem[]; onClear: () => void }) {
  const contacts = withMockContacts(useSiteContent().contacts);
  const hasWidget = getSocialLinks(contacts).length > 0 || hasValue(contacts.phoneHref);

  return (
    <div className={`fixed bottom-5 z-40 ${hasWidget ? "right-20" : "right-5"}`}>
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            role="region"
            aria-label="Порівняння будинків"
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="flex h-12 items-center gap-1.5 rounded-full bg-foreground p-1.5 text-background shadow-[0_18px_50px_-10px_rgb(0_0_0/0.45)] ring-2 ring-primary"
          >
            <div className="flex shrink-0 -space-x-4 sm:-space-x-3">
              {items.slice(0, 3).map((item) => (
                <motion.img
                  key={item.id}
                  layout
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  src={item.img}
                  alt={item.name}
                  title={item.name}
                  className="h-9 w-9 rounded-full border-2 border-foreground object-cover"
                />
              ))}
              {items.length > 3 && (
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-foreground bg-background text-xs font-bold text-foreground">
                  +{items.length - 3}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClear}
              aria-label="Очистити порівняння"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full opacity-70 transition hover:bg-background/15 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
            <Link
              to="/compare"
              className="group inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              Порівняти ({items.length})
              <ArrowRight className="hidden h-4 w-4 transition-transform group-hover:translate-x-1 sm:block" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
