import { LoginForm } from "@/components/admin/forms";

export default function LoginPage() {
  return (
    <div className="rounded-3xl border border-line bg-paper p-8">
      <h1 className="font-display text-3xl">Přihlášení do administrace</h1>
      <p className="mt-2 mb-6 text-sm text-stone">Přístup mají jen provozovatelé obchodu.</p>
      <LoginForm />
    </div>
  );
}
