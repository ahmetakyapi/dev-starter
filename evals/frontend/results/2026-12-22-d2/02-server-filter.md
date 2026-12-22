```tsx
// app/orders/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

type Status = Order["status"];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export const metadata: Metadata = { title: "Siparişler" };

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

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

// Tekrarlanan (?status=open&status=done) ya da bilinmeyen değer Tümü sayılır.
function parseStatus(value: string | string[] | undefined): Status | undefined {
  return value === "open" || value === "done" ? value : undefined;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const status = parseStatus((await searchParams).status);
  const orders = await listOrders(status);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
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
                      ? "border-current bg-overlay text-strong"
                      : "border-line text-body hover:bg-overlay hover:text-strong",
                  )}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {orders.length === 0 ? (
        <EmptyOrders status={status} />
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {orders.map((order) => (
            <li
              key={order.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 text-base"
            >
              <span className="font-medium wrap-break-word text-strong">{order.customer}</span>
              <span className="min-w-24 text-muted">{STATUS_LABEL[order.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function EmptyOrders({ status }: { status?: Status }) {
  return (
    <section className="mt-6 rounded-xl border border-line bg-surface px-4 py-10 text-center">
      <h2 className="text-base font-semibold text-strong">
        {status ? EMPTY_TITLE[status] : "Henüz Sipariş Yok"}
      </h2>
      <p className="mt-2 text-base text-body">
        {status
          ? "Diğer durumdaki siparişleri görmek için süzgeci kaldır."
          : "İlk sipariş geldiğinde burada listelenir. Beklediğin bir sipariş varsa sayfayı yenile."}
      </p>
      {status ? (
        <Link
          href="/orders"
          scroll={false}
          className={cn(
            "mt-4 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-base font-medium text-strong transition-colors hover:bg-overlay active:bg-overlay",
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

Not: `listOrders` hata verirse en yakın `error.tsx` devreye girer; `app/orders/error.tsx` var mı bağlamda görünmüyor. Müşteri adları listelendiği için sayfanın `auth()` denetimi de gerekebilir, bağlamda oturum bilgisi olmadığından eklenmedi.
Not: Kod çalıştırılmadı (build, tip denetimi ve lint yapılmadı); yeni sipariş ekleme rotası verilmediği için Tümü boşken böyle bir eylem bağlantısı konmadı.
