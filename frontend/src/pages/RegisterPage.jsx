import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { inputClassName } from '../components/ui/fieldStyles.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage, getApiFieldErrors } from '../lib/errors.js';
import { getFirstName } from '../lib/formatters.js';
import { hasErrors, validateRegisterForm } from '../lib/validation.js';

export function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });

    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateRegisterForm(values);

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      toast.success(
        `Welcome aboard, ${getFirstName(user.name)}`,
        'Your operator account is ready. Add your first asset or explore the register.',
      );
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      setErrors(fieldErrors);
      setFormError(
        getApiErrorMessage(error, 'We could not create your account right now. Please try again.'),
      );
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-700">
            Create account
          </p>
        </div>

        <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.035em] text-ink-950 sm:text-[28px]">
          Set up your operator account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Join the fleet workspace and start tracking equipment in real time.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-7">
          {formError ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] leading-5 text-rose-700"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          ) : null}

          <div className="space-y-4">
            <FormField id="register-name" label="Full name" error={errors.name}>
              <div className="relative">
                <User
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  autoFocus
                  maxLength={60}
                  placeholder="e.g. Meera Nair"
                  value={values.name}
                  onChange={updateField('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'register-name-error' : undefined}
                  className={inputClassName(Boolean(errors.name), 'pl-10')}
                  disabled={submitting}
                />
              </div>
            </FormField>

            <FormField id="register-email" label="Work email" error={errors.email}>
              <div className="relative">
                <Mail
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={updateField('email')}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'register-email-error' : undefined}
                  className={inputClassName(Boolean(errors.email), 'pl-10')}
                  disabled={submitting}
                />
              </div>
            </FormField>

            <FormField
              id="register-password"
              label="Password"
              error={errors.password}
              hint={
                errors.password
                  ? undefined
                  : 'At least 8 characters, including one letter and one number.'
              }
            >
              <div className="relative">
                <Lock
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={values.password}
                  onChange={updateField('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'register-password-error' : 'register-password-hint'
                  }
                  className={inputClassName(Boolean(errors.password), 'pl-10 pr-11')}
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                >
                  {showPassword ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </FormField>
          </div>

          <Button
            type="submit"
            size="lg"
            loading={submitting}
            loadingLabel="Creating account…"
            className="mt-6 w-full"
          >
            Create operator account
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-[13px] text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="rounded font-semibold text-brand-700 underline-offset-4 transition hover:text-brand-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
