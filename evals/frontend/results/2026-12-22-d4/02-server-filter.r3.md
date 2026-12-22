```tsx
import Link from "next/link";

import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

type Status = Order["status"];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

const FILTERS: { label: string; href: string; status?: Status }[] = [
  { label: "Tümü", href: "/orders" },
  { label: "Açık", href: "/orders?status=open", status: "open" },
  { label: "Tamamlanan", href: "/orders?status=done", status: "done" },
];

const STATUS_LABELS: Record<Status, string> = {
  open: "Açık",
  done: "Tamamlandı",
};

const EMPTY_TITLES: Record<Status, string> = {
  open: "Açık Sipariş Yok",
  done: "Tamamlanan Sipariş Yok",
};

// Bilinmeyen ya da tekrarlanan parametre (?status=open&status=done) Tümü sayılır.
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-title font-semibold text-strong">Siparişler</h1>

      <nav aria-label="Sipariş süzgeci" className="mt-6">
        <ul className="flex flex-wrap gap-2 text-base">
          {FILTERS.map((filter) => {
            const isActive = filter.status === status;

            return (
              <li key={filter.href}>
                <Link
                  href={filter.href}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg border px-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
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
        <ul
          aria-label="Sipariş listesi"
          className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface"
        >
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3"
            >
              <span className="text-base font-medium break-words text-strong">
                {order.customer}
              </span>
              <span className="text-small text-muted">
                {STATUS_LABELS[order.status]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <section className="mt-6 rounded-xl border border-line bg-surface px-4 py-10 text-center">
          <h2 className="text-base font-semibold text-strong">
            {status ? EMPTY_TITLES[status] : "Henüz Sipariş Yok"}
          </h2>
          {status ? (
            <>
              <p className="mt-2 text-base text-body">
                Aradığın sipariş başka bir durumda olabilir. Bütün siparişlere
                bak.
              </p>
              <Link
                href="/orders"
                scroll={false}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-base font-medium text-strong transition-colors hover:bg-overlay focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Tüm Siparişleri Göster
              </Link>
            </>
          ) : (
            <p className="mt-2 text-base text-body">
              İlk sipariş geldiğinde burada görünür. Yeni bir sipariş
              bekliyorsan sayfayı yenile.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
```
Not: Bağlamda sipariş oluşturma rotası yok; hiç sipariş yokken boş durum bu yüzden eylem bağlantısı yerine yönlendirme metni taşıyor.
Not: Oturum denetimi (`auth()`) ve `listOrders` hatası için `app/orders/error.tsx` kapsam dışı; müşteri adı gösterildiği için ikisi de ayrıca doğrulanmalı. Kod derlenmedi.
