## Bağlam
Next 16, React 19.2, Tailwind v4. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
Var olan `components/plan-card.tsx`:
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
      <Button onClick={onSelect}>Seç</Button>
    </section>
  );
}
```
## Metin
Buton hangi planın seçildiğini söylesin: "Pro Planını Seç" gibi. Dosyanın tamamını ver.
Kabul: (1) buton metni plan adını içerir, (2) başka davranış ve görünüm değişmez.
