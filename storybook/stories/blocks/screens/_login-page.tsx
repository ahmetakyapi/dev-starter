"use client";

import { CircleCheck, Orbit } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthCard, type AuthState } from "@/components/ui/auth-card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "../../_lib/Frame";
import { LoginOrbit } from "./_login-orbit";

async function demoSignIn(_: AuthState, data: FormData): Promise<AuthState> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email.includes("@")) return { email, fieldErrors: { email: "Geçerli bir e-posta adresi yaz." } };
  if (!password) return { email, fieldErrors: { password: "Şifreni yaz." } };
  if (password.length < 8) return { email, error: "E-posta ya da şifre hatalı." };
  return { email };
}

async function demoSocial() {
  await new Promise((resolve) => setTimeout(resolve, 300));
}

type LoginScreenProps = { mode: "giris" | "kayit" };

export function LoginScreen({ mode }: LoginScreenProps) {
  const signUp = mode === "kayit";
  const [signedIn, setSignedIn] = useState("");
  return (
    <Screen>
      <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-md font-semibold text-strong">
            <span aria-hidden className="inline-grid size-7 place-items-center rounded-sm bg-brand text-on-brand">
              <Orbit className="size-4" strokeWidth={2} />
            </span>
            Yörünge
          </Link>
          <Link
            href={signUp ? "/giris" : "/kayit"}
            className="inline-flex min-h-11 items-center rounded-md px-3 text-base font-medium text-body transition-colors hover:bg-surface hover:text-strong pointer-fine:min-h-9"
          >
            {signUp ? "Giriş Yap" : "Hesap Oluştur"}
          </Link>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
          <h1 className="sr-only">{signUp ? "Yörünge'ye Kaydol" : "Yörünge'ye Giriş"}</h1>
          {signedIn ? (
            <EmptyState
              icon={<CircleCheck />}
              title="Giriş Yapıldı"
              hint={signedIn}
              action={
                <Button variant="secondary" onClick={() => setSignedIn("")}>
                  Çıkış Yap
                </Button>
              }
            />
          ) : (
          <AuthCard
            action={async (state, data) => {
              const next = await demoSignIn(state, data);
              if (next && !next.error && !next.fieldErrors) setSignedIn(`${next.email} ile çalışma alanına girdin.`);
              return next;
            }}
            socialAction={async (data) => {
              await demoSocial();
              setSignedIn(`${data.get("provider") === "github" ? "GitHub" : "Google"} hesabınla çalışma alanına girdin.`);
            }}
            forgotHref={signUp ? undefined : "/sifremi-unuttum"}
            title={signUp ? "Hesap Oluştur" : "Tekrar Hoş Geldin"}
            description={
              signUp
                ? "Ekibinle birlikte çalışmaya iki dakikada başla. Kredi kartı istemiyoruz."
                : "Destek çalışma alanına e-posta ya da bir sağlayıcıyla gir."
            }
            submitLabel={signUp ? "Kaydol" : "Giriş Yap"}
            pendingLabel={signUp ? "Hesap Oluşturuluyor" : "Giriş Yapılıyor"}
            passwordAutoComplete={signUp ? "new-password" : "current-password"}
            footer={
              signUp ? (
                <>
                  Zaten hesabın var mı?{" "}
                  <Link href="/giris" className="font-semibold text-strong underline-offset-4 hover:underline">
                    Giriş Yap
                  </Link>
                </>
              ) : (
                <>
                  Ekibin Yörünge kullanıyor mu?{" "}
                  <Link href="/davet" className="font-semibold text-strong underline-offset-4 hover:underline">
                    Davet Bağlantısıyla Katıl
                  </Link>
                </>
              )
            }
          />
          )}
          {signUp && !signedIn ? (
            <p className="mt-4 max-w-sm text-center text-small text-pretty text-muted">
              Kaydolarak{" "}
              <Link href="/kosullar" className="font-medium text-body underline underline-offset-4">
                Kullanım Koşulları
              </Link>
              'nı ve{" "}
              <Link href="/gizlilik" className="font-medium text-body underline underline-offset-4">
                Gizlilik Bildirimi
              </Link>
              'ni kabul etmiş olursun.
            </p>
          ) : null}
        </main>

        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-5 pb-6 text-small text-muted">
          <span>© 2026 Yörünge</span>
          <Link href="/gizlilik" className="inline-flex min-h-11 items-center hover:text-strong pointer-fine:min-h-6">
            Gizlilik
          </Link>
          <Link href="/kosullar" className="inline-flex min-h-11 items-center hover:text-strong pointer-fine:min-h-6">
            Koşullar
          </Link>
          <Link href="/durum" className="inline-flex min-h-11 items-center hover:text-strong pointer-fine:min-h-6">
            Sistem Durumu
          </Link>
        </footer>
      </div>
      <LoginOrbit />
      </div>
    </Screen>
  );
}
