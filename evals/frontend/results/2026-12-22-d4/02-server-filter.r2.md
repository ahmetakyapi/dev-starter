```tsx
import Link from "next/link";

import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

type Status = Order["status"];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

type Filter = { label: string; href: string; status?: Status };

const FILTERS: Filter[] = [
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

/** Bilinmeyen ya da yinelenen parametre süzgeçsiz (Tümü) sayılır. */
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 text-base text-body sm:px-6">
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
                    "inline-flex min-h-11 items-center rounded-lg border px-4 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    isActive
                      ? "border-line bg-overlay text-strong"
                      : "border-transparent text-muted hover:text-strong active:bg-overlay",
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
        <ul className="mt-6 rounded-xl border border-line bg-surface">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-line px-4 py-3 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-strong">{order.customer}</p>
                <p className="truncate text-small text-muted">{order.id}</p>
              </div>
              <span className="min-w-24 text-right text-small text-body">
                {STATUS_LABELS[order.status]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <section className="mt-6 rounded-xl border border-line bg-surface px-6 py-12 text-center">
          <h2 className="font-semibold text-strong">
            {status ? EMPTY_TITLES[status] : "Henüz Sipariş Yok"}
          </h2>
          {status ? (
            <>
              <p className="mt-2">
                Bu süzgece uyan sipariş bulunamadı. Diğer siparişleri görmek için süzgeci kaldırın.
              </p>
              <Link
                href="/orders"
                scroll={false}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-medium text-strong transition-colors hover:bg-overlay focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Tüm Siparişleri Göster
              </Link>
            </>
          ) : (
            <p className="mt-2">
              İlk sipariş geldiğinde burada listelenir. Yeni sipariş bekliyorsanız sayfayı yenileyin.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
```

Not: Sayfada yetki kontrolü yok; bağlamda `auth()` verilmedi, siparişler herkese açık değilse eklenmeli.
Not: `listOrders` hatası için `app/orders/error.tsx` kapsam dışında kaldı; kod derlenip çalıştırılmadı.
