```tsx
import Link from "next/link";
import { listOrders, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";

const FILTERS: { value: Order["status"] | undefined; label: string; href: string }[] = [
  { value: undefined, label: "Tümü", href: "/orders" },
  { value: "open", label: "Açık", href: "/orders?status=open" },
  { value: "done", label: "Tamamlanan", href: "/orders?status=done" },
];

type PageProps = { searchParams: Promise<{ status?: string | string[] }> };

export default async function OrdersPage({ searchParams }: PageProps) {
  const { status: raw } = await searchParams;
  const status = raw === "open" || raw === "done" ? raw : undefined;
  const orders = await listOrders(status);

  return (
    <main className="mx-auto grid max-w-3xl gap-6 p-6">
      <h1 className="text-title text-strong">Siparişler</h1>
      <nav aria-label="Sipariş süzgeci" className="flex gap-2">
        {FILTERS.map((filter) => {
          const selected = filter.value === status;
          return (
            <Link
              key={filter.label}
              href={filter.href}
              scroll={false}
              aria-current={selected ? "page" : undefined}
              className={cn("inline-flex min-h-11 items-center rounded-md px-3 text-small", selected ? "bg-overlay text-strong" : "text-muted")}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>
      {orders.length > 0 ? (
        <ul className="grid gap-2">
          {orders.map((order) => (
            <li key={order.id} className="flex justify-between rounded-lg bg-surface p-4 text-base text-body">
              <span className="text-strong">{order.customer}</span>
              <span>{order.status === "open" ? "Açık" : "Tamamlandı"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-muted">
          {status ? "Bu süzgeçte sipariş yok. Bütün siparişler için Tümü'ne dön." : "Henüz sipariş yok. İlk sipariş geldiğinde burada görünür."}
        </p>
      )}
    </main>
  );
}
```
