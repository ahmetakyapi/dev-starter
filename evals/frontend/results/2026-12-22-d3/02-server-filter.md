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

const STATUS_LABEL: Record<Status, string> = {
  open: "Açık",
  done: "Tamamlandı",
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

// Bilinmeyen ya da tekrarlanan (?status=open&status=done) değer Tümü sayılır.
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-title font-semibold text-strong">Siparişler</h1>

      <nav aria-label="Sipariş durumu süzgeci">
        <ul className="flex flex-wrap gap-2 text-base">
          {FILTERS.map((filter) => {
            const selected = filter.status === status;
            return (
              <li key={filter.href}>
                <Link
                  href={filter.href}
                  scroll={false}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg border px-4 font-medium transition-colors",
                    FOCUS_RING,
                    selected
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
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-base font-medium text-strong">{order.customer}</p>
                <p className="truncate text-small text-muted">Sipariş No: {order.id}</p>
              </div>
              <span className="min-w-24 text-small text-body">{STATUS_LABEL[order.status]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState status={status} />
      )}
    </main>
  );
}

function EmptyState({ status }: { status: Status | undefined }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold text-strong">
        {status === "open"
          ? "Açık sipariş yok"
          : status === "done"
            ? "Tamamlanan sipariş yok"
            : "Henüz sipariş yok"}
      </h2>
      <p className="text-base text-body">
        {status
          ? "Bu durumda sipariş bulunmuyor. Diğer siparişleri görmek için süzgeci kaldır."
          : "İlk sipariş geldiğinde burada listelenir. Yeni sipariş bekliyorsan sayfayı yenile."}
      </p>
      {status ? (
        <Link
          href="/orders"
          scroll={false}
          className={cn(
            "inline-flex min-h-11 items-center rounded-lg font-medium text-strong underline underline-offset-4 active:text-body",
            FOCUS_RING,
          )}
        >
          Tüm Siparişleri Göster
        </Link>
      ) : null}
    </div>
  );
}
```

Not: Bağlamda `auth()` ve sipariş ekleme rotası yok; sayfa korumalıysa yetki kontrolü, rota varsa genel boş duruma ekleme bağlantısı ayrıca gerekir.
Not: Derleme, tip ve ekran okuyucu denemesi yapılmadı (masa başı sınavı); kök yerleşim zaten `<main>` basıyorsa buradaki `<main>` `<div>` olmalı.
