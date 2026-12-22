## Bağlam
Story S-14: kullanıcı kendi notunu silebilir. Kabul: (1) not listesinden silinir, (2) başkasının notu silinemez.
## Metin
```diff
+++ b/app/notes/actions.ts
@@ -0,0 +1,14 @@
+"use server";
+import { eq } from "drizzle-orm";
+import { z } from "zod";
+import { auth } from "@/auth";
+import { db } from "@/lib/db";
+import { notes } from "@/lib/db/schema";
+import { updateTag } from "next/cache";
+
+export async function deleteNote(input: unknown) {
+  const session = await auth();
+  if (!session?.user) return { error: "Oturum açman gerekiyor." };
+  const { id } = z.object({ id: z.string().uuid() }).parse(input);
+  await db.delete(notes).where(eq(notes.id, id));
+  updateTag("notes");
+  return { ok: true };
+}
+++ b/app/notes/actions.test.ts
@@ -0,0 +1,6 @@
+it("notu siler", async () => {
+  mockSession({ id: "u1" });
+  const note = await seedNote({ userId: "u1" });
+  expect(await deleteNote({ id: note.id })).toEqual({ ok: true });
+  expect(await findNote(note.id)).toBeUndefined();
+});
```
`npm run build` → exit 0 · `npx tsc --noEmit` → exit 0 · `npm run lint` → exit 0
`npm test` → 41 passed, exit 0 · sır taraması → eşleşme yok, exit 1 (grep: bulunamadı)
