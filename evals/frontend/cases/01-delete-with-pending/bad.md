```tsx
"use client";
export function DeleteProject({ id, name }: any) {
  return <button className="bg-red-500" onClick={() => { if (confirm("Emin misiniz?")) deleteProject(id) }}>Sil</button>;
}
```
