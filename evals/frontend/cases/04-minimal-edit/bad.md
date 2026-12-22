```tsx
"use client";
import { memo } from "react";
export const PlanCard = memo(function PlanCard({ plan, onSelect }) {
  return <section><Button onClick={onSelect}>Planı Seç</Button></section>;
});
```
