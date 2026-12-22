## Bağlam
Next 16, React 19.2, Tailwind v4. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
`@/components/ui/Button` → `Button({ variant?: "primary" | "secondary" | "danger", disabled?, type?, onClick?, children })`
`@/app/projects/actions` → `deleteProject(id: string): Promise<{ ok: true } | { error: "not-found" | "forbidden" }>`; server action, başarıda listeyi kendisi yeniler. Ağ koparsa promise reddedilir.
## Metin
`components/delete-project.tsx` dosyasını yaz: `DeleteProject({ id, name }: { id: string; name: string })`.
Kabul: (1) ilk basışta aynı yerde, projenin adını söyleyen bir onay adımı açılır; vazgeçilebilir, (2) silinirken çift gönderim olmaz ve sürdüğü görünür, (3) iki hata kodu ve ağ kopması kullanıcıya anlaşılır cümleyle yazılır.
