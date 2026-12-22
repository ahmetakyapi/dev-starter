```tsx
"use client";
import { useSearchParams } from "next/navigation";
export default function OrdersPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status;
  return <div className="dark:bg-black">{status}</div>;
}
```
