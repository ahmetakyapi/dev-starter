```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

type Status = Order["status"];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

type Filter = { label: string; href: string; status?: Status };

type EmptyCopy = { title: string; description: string };

const FILTERS: Filter[] = [
  { label: "Tümü", href: "/orders" },
  { label: "Açık", href: "/orders?status=open", status: "open" },
  { label: "Tamamlanan", href: "/orders?status=done", status: "done" },
];

const STATUS_LABELS: Record<Status, string> = {
  open: "Açık",
  done: "Tamamlandı",
};

const EMPTY_COPY: Record<Status | "all", EmptyCopy> = {
  all: {
    title: "Henüz Sipariş Yok",
    description: "İlk sipariş geldiğinde burada listelenir. Yeni sipariş bekliyorsan sayfayı yenile.",
  },
  open: {
    title: "Açık Sipariş Yok",
    description: "Bekleyen sipariş kalmadı. Tamamlananları görmek için tüm siparişlere dön.",
  },
  done: {
    title: "Tamamlanan Sipariş Yok",
    description: "Tamamlanan siparişler burada birikir. Bekleyenleri görmek için tüm siparişlere dön.",
  },
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

export const metadata: Metadata = { title: "Siparişler" };

// Geçersiz ya da tekrarlanan (?status=a&status=b) parametre Tümü sayılır.
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-title font-semibold text-strong">Siparişler</h1>

      <nav aria-label="Sipariş süzgeci" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const isActive = filter.status === status;

            return (
              <li key={filter.href}>
                <Link
                  href={filter.href}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg border px-4 text-base font-medium transition-colors active:bg-overlay",
                    FOCUS_RING,
                    isActive
                      ? "border-line bg-surface text-strong"
                      : "border-transparent text-muted hover:text-strong",
                  )}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {orders.length > 0 ? (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4"
            >
              <span className="wrap-break-word text-base font-medium text-strong">
                {order.customer}
              </span>
              <span className="min-w-24 text-right text-base text-muted">
                {STATUS_LABELS[order.status]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyOrders status={status} />
      )}
    </main>
  );
}

function EmptyOrders({ status }: { status?: Status }) {
  const { title, description } = EMPTY_COPY[status ?? "all"];

  return (
    <section className="mt-6 rounded-xl border border-line bg-surface px-6 py-12 text-center">
      <h2 className="text-base font-semibold text-strong">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-base text-body">{description}</p>
      {status ? (
        <Link
          href="/orders"
          scroll={false}
          className={cn(
            "mt-4 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-base font-medium text-strong transition-colors hover:bg-overlay",
            FOCUS_RING,
          )}
        >
          Tüm Siparişleri Göster
        </Link>
      ) : null}
    </section>
  );
}
```

Not: Bağlamda oturum yardımcısı yok; sayfa müşteri adı gösterdiği için yayından önce `auth()` ile yetki kontrolü eklenmeli.
Not: Derleme, tip ve lint kontrolü çalıştırılmadı (masa başı görev).
