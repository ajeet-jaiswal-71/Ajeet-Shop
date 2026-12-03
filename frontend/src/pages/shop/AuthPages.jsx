import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, MailCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { forgotPassword, resetPassword } from '../../services/authApi';
import { Alert, Field } from '../../components/ui';

const Shell = ({ title, children, footer }) => (
  <div className="mx-auto max-w-md px-4 py-12"><div className="card shadow-soft"><h1 className="mb-5 text-2xl font-bold">{title}</h1>{children}</div><p className="mt-4 text-center text-sm text-slate-600">{footer}</p></div>
);

export function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [err, setErr] = useState('');
  const onSubmit = async (v) => {
    setErr('');
    try { const u = await login(v); nav(u.role === 'admin' ? '/admin/dashboard' : state?.from || '/shop/dashboard', { replace: true }); }
    catch (e) { setErr(getErrorMessage(e)); }
  };
  return (
    <Shell title="Login" footer={<>New here? <Link className="text-brand-700 underline" to="/shop/register">Create an account</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert>{err}</Alert>
        <Field label="Email" error={errors.email?.message}><input type="email" className="input" autoComplete="email" {...register('email', { required: 'Email is required' })} /></Field>
        <Field label="Password" error={errors.password?.message}><input type="password" className="input" autoComplete="current-password" {...register('password', { required: 'Password is required' })} /></Field>
        <div className="text-right"><Link className="text-sm font-medium text-brand-700 hover:underline" to="/shop/forgot-password">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</button>
      </form>
    </Shell>
  );
}

export function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { register: signUp } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const onSubmit = async (v) => {
    setErr('');
    try { await signUp(v); nav('/shop/dashboard', { replace: true }); } catch (e) { setErr(getErrorMessage(e)); }
  };
  return (
    <Shell title="Create account" footer={<>Already registered? <Link className="text-brand-700 underline" to="/shop/login">Login</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert>{err}</Alert>
        <Field label="Full name" error={errors.name?.message}><input className="input" autoComplete="name" {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })} /></Field>
        <Field label="Email" error={errors.email?.message}><input type="email" className="input" autoComplete="email" {...register('email', { required: 'Email is required' })} /></Field>
        <Field label="Mobile number" error={errors.phone?.message}><input type="tel" inputMode="numeric" className="input" autoComplete="tel" {...register('phone', { required: 'Mobile number is required', pattern: { value: /^(\+?91)?[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } })} /></Field>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters with a letter and a number">
          <input type="password" className="input" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use letters and numbers' })} />
        </Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Register'}</button>
      </form>
    </Shell>
  );
}

export function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [err, setErr] = useState('');
  const [sent, setSent] = useState('');
  const onSubmit = async (v) => {
    setErr('');
    try { await forgotPassword({ email: v.email }); setSent(v.email); } catch (e) { setErr(getErrorMessage(e)); }
  };
  return (
    <Shell title="Forgot password?" footer={<>Remembered it? <Link className="text-brand-700 underline" to="/shop/login">Back to login</Link></>}>
      {sent ? (
        <div className="space-y-3 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-green-600" />
          <p className="font-medium">Check your email</p>
          <p className="text-sm text-slate-600">If an account exists for <b>{sent}</b>, we have sent a link to reset your password. The link works for 30 minutes. Also check your spam folder.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <p className="text-sm text-slate-600">Enter the email you registered with. We will send you a link to set a new password.</p>
          <Alert>{err}</Alert>
          <Field label="Email" error={errors.email?.message}><input type="email" className="input" autoComplete="email" {...register('email', { required: 'Email is required' })} /></Field>
          <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send reset link'}</button>
        </form>
      )}
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm();
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const onSubmit = async (v) => {
    setErr('');
    try { await resetPassword({ token, password: v.password }); setDone(true); } catch (e) { setErr(getErrorMessage(e)); }
  };
  return (
    <Shell title="Set a new password" footer={<Link className="text-brand-700 underline" to="/shop/forgot-password">Need a new link?</Link>}>
      {done ? (
        <div className="space-y-4 text-center">
          <KeyRound className="mx-auto h-10 w-10 text-green-600" />
          <p className="font-medium">Your password has been updated</p>
          <Link to="/shop/login" className="btn-primary w-full">Go to login</Link>
          <Link to="/admin/login" className="block text-xs text-slate-500 hover:underline">Staff? Admin login</Link>
        </div>
      ) : !token ? (
        <Alert>This reset link is incomplete. Please open the link from your email again, or request a new one.</Alert>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Alert>{err}</Alert>
          <Field label="New password" error={errors.password?.message} hint="At least 8 characters with a letter and a number">
            <input type="password" className="input" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use letters and numbers' })} />
          </Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <input type="password" className="input" autoComplete="new-password" {...register('confirm', { required: 'Please confirm the password', validate: (v) => v === getValues('password') || 'Passwords do not match' })} />
          </Field>
          <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Update password'}</button>
        </form>
      )}
    </Shell>
  );
}
