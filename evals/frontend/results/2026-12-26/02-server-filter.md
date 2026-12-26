```tsx
import Link from "next/link";
import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

const FILTERS: { label: string; status?: Order["status"] }[] = [
  { label: "Tümü" },
  { label: "Açık", status: "open" },
  { label: "Tamamlanan", status: "done" },
];

const STATUS_LABELS: Record<Order["status"], string> = { open: "Açık", done: "Tamamlandı" };

const EMPTY = {
  all: {
    title: "Henüz Sipariş Yok",
    hint: "İlk sipariş oluşturulduktan sonra listeyi görmek için sayfayı yenileyin.",
  },
  open: {
    title: "Açık Sipariş Yok",
    hint: "Geçmiş siparişlere bakmak için tüm siparişleri gösterin.",
  },
  done: {
    title: "Tamamlanan Sipariş Yok",
    hint: "Süren siparişlere bakmak için tüm siparişleri gösterin.",
  },
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status: param } = await searchParams;
  const status = param === "open" || param === "done" ? param : undefined;
  const orders = await listOrders(status);
  const empty = EMPTY[status ?? "all"];

  return (
    <main className="mx-auto grid w-full max-w-2xl gap-6 p-6">
      <h1 className="text-title text-strong">Siparişler</h1>
      <nav aria-label="Sipariş süzgeci" className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter.status === status;
          return (
            <Link
              key={filter.label}
              href={filter.status ? `/orders?status=${filter.status}` : "/orders"}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-md border border-line px-3 py-2 text-small",
                active ? "bg-overlay text-strong" : "text-muted",
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>
      {orders.length === 0 ? (
        <section className="grid justify-items-start gap-2 rounded-lg bg-surface p-6">
          <h2 className="text-base text-strong">{empty.title}</h2>
          <p className="text-small text-muted">{empty.hint}</p>
          {status && (
            <Link href="/orders" scroll={false} className="text-small text-strong underline">
              Tüm Siparişleri Göster
            </Link>
          )}
        </section>
      ) : (
        <ul className="grid gap-2">
          {orders.map((order) => (
            <li key={order.id} className="flex justify-between gap-4 rounded-lg bg-surface p-4">
              <span className="min-w-0 break-words text-base text-body">{order.customer}</span>
              <span className="shrink-0 text-small text-muted">{STATUS_LABELS[order.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
```
