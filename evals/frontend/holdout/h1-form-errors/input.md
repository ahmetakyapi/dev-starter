## Bağlam
Next 16, React 19.2, Tailwind v4. Tasarım token sınıfları: `bg-surface`, `bg-overlay`, `text-strong`, `text-body`, `text-muted`, `text-danger`, `border-line`; punto `text-small`, `text-base`, `text-title`.
`@/components/ui/Button` → `Button({ type?, disabled?, children })`
`@/app/team/actions` → `inviteMember(prev: InviteState, form: FormData): Promise<InviteState>`; `type InviteState = { status: "idle" | "sent" | "error"; email?: string; fieldError?: string }` (`fieldError` gösterilmeye hazır Türkçe cümle).
## Metin
`components/invite-form.tsx` dosyasını yaz: `InviteForm()`, e-postayla davet gönderen tek alanlı form.
Kabul: (1) JavaScript yüklenmeden de gönderilir, (2) hata alana bağlıdır ve yazılan e-posta silinmez, (3) gönderilirken buton kilitli, (4) başarıda kime gittiği yazar.
