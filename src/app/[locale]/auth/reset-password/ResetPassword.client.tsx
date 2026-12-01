"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AuthError, resetPassword } from "@/features/auth/api/auth.api";
import { isStrongPassword } from "@/shared/auth/password-policy";

export function ResetPasswordClient() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError(t("resetPasswordMissingToken"));
      return;
    }

    if (password !== confirm) {
      setError(t("passwordMismatch"));
      return;
    }

    if (!isStrongPassword(password)) {
      setError(t("passwordPolicy"));
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof AuthError ? err.message : t("resetPasswordFailed"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-md border p-6">
        <h1 className="text-xl font-semibold mb-2">{t("resetPasswordTitle")}</h1>
        <p className="text-sm text-gray-600 mb-4">{t("resetPasswordSubtitle")}</p>

        {done ? (
          <p className="text-sm text-teal-800 bg-teal-50 border border-teal-100 rounded-lg p-3">
            {t("resetPasswordSuccess")}
          </p>
        ) : (
          <form className="flex flex-col gap-3" onSubmit={onSubmit}>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("password")}
              autoComplete="new-password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg"
            />
            <input
              type="password"
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder={t("confirmPassword")}
              autoComplete="new-password"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg"
            />
            {error ? (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-60"
            >
              {loading ? t("pleaseWait") : t("resetPasswordSubmit")}
            </button>
          </form>
        )}

        <Link
          href="/auth/login"
          className="inline-block mt-4 text-sm text-gray-500 underline"
        >
          {t("verifyEmailGoToSignIn")}
        </Link>
      </div>
    </div>
  );
}
