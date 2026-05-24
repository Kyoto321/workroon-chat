import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function RegisterPage() {
  return (
    <div className="rounded-2xl border border-surface-border bg-surface p-8 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
            <MessageCircle className="h-5 w-5" />
          </span>
          <span className="font-bold text-lg">Worknoon Chat</span>
        </div>
        <ThemeToggle />
      </div>
      <h1 className="mb-6 text-2xl font-bold">Create your account</h1>
      <RegisterForm />
      <p className="mt-6 text-center text-sm">
        <Link href="/" className="text-slate-500 hover:text-brand-600">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
