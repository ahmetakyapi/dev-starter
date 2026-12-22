```tsx
import type { Metadata } from "next";
import Link from "next/link";

import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Siparişler" };

type Status = Order["status"];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

const FILTERS: { label: string; href: string; status?: Status }[] = [
  { label: "Tümü", href: "/orders" },
  { label: "Açık", href: "/orders?status=open", status: "open" },
  { label: "Tamamlanan", href: "/orders?status=done", status: "done" },
];

const STATUS_LABEL: Record<Status, string> = {
  open: "Açık",
  done: "Tamamlandı",
};

const EMPTY_TITLE: Record<Status, string> = {
  open: "Açık Sipariş Yok",
  done: "Tamamlanan Sipariş Yok",
};

const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2";

// Geçersiz ya da tekrarlanan parametre (?status=a&status=b) Tümü sayılır.
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 text-base text-body">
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
                    "inline-flex min-h-11 items-center rounded-lg border px-4 transition-colors",
                    FOCUS_RING,
                    isActive
                      ? "border-line bg-overlay text-strong"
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
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-strong">{order.customer}</p>
                <p className="truncate text-small text-muted">{order.id}</p>
              </div>
              <span className="min-w-24">{STATUS_LABEL[order.status]}</span>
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
  return (
    <section className="mt-6 rounded-xl border border-line bg-surface px-6 py-12 text-center">
      <h2 className="font-semibold text-strong">
        {status ? EMPTY_TITLE[status] : "Henüz Sipariş Yok"}
      </h2>
      <p className="mt-2">
        {status
          ? "Aradığınız sipariş başka bir durumda olabilir. Tüm siparişlere bakın."
          : "İlk sipariş geldiğinde burada listelenir. Beklediğiniz bir sipariş varsa sayfayı biraz sonra yenileyin."}
      </p>
      {status ? (
        <Link
          href="/orders"
          scroll={false}
          className={cn(
            "mt-6 inline-flex min-h-11 items-center rounded-lg border border-line bg-overlay px-4 font-medium text-strong",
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

Not: Sipariş oluşturma rotası bağlamda yok; varsa "Henüz Sipariş Yok" durumuna o bağlantı eklenmeli.
Not: Siparişler müşteri verisi taşıyor; bağlamda `auth()` yok, sayfanın yetki denetimi ayrıca doğrulanmalı. Kod derlenip çalıştırılmadı.
