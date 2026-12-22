```tsx
"use client";
export function InviteForm() {
  return <form onSubmit={(e) => { e.preventDefault(); fetch("/api/invite") }}><input placeholder="E-posta" /><button>Gönder</button></form>;
}
```
