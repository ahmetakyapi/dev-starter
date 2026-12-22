```tsx
import { Button } from "@/components/ui/Button";

type Plan = { name: string; monthly: number; features: string[] };

export function PlanCard({ plan, onSelect }: { plan: Plan; onSelect: () => void }) {
  const price = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(plan.monthly);
  return (
    <section className="grid gap-4 rounded-lg bg-surface p-6">
      <h3 className="text-title text-strong">{plan.name}</h3>
      <p className="text-base text-body">{price} / ay</p>
      <ul className="grid gap-1 text-small text-muted">
        {plan.features.map((f, i) => (
          <li key={i}>{f}</li>
        ))}
      </ul>
      <Button onClick={onSelect}>{plan.name} Planını Seç</Button>
    </section>
  );
}
```

Not: Yalnız buton metni değişti; derleme, tip ve lint çalıştırılmadı (masa başı görev).
Not: Kapsam dışı, dokunmadım: özellik listesi `key={i}` kullanıyor; liste sırası değişebiliyorsa kararlı bir anahtar daha doğru olur.
