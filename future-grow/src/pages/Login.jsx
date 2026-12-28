import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Smartphone, KeyRound, ShieldCheck, BadgeCheck, ReceiptText, Coins } from 'lucide-react';
import { useAuth, DEMO_OTP, ROLES } from '@/store/auth';
import { Field, NativeSelect, SegmentedControl } from '@/components/system';
import AuthBackdrop from '@/components/system/auth-backdrop';
import AuthShowcase from '@/components/system/auth-showcase';
import { CoinStage } from '@/components/system/pv-coin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BlurFade } from '@/components/ui/blur-fade';

const POINTS = [
  { icon: BadgeCheck, title: 'Hallmarked', text: 'BIS mark, purity and HUID you can verify.' },
  { icon: ReceiptText, title: 'Full price breakup', text: 'Gold, stones, making and GST shown before you buy.' },
  { icon: Coins, title: 'Today’s gold rate', text: 'The day’s rate with the time it was updated.' },
];

export default function Login() {
  const { loginCustomer, loginStaff } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/dashboard';
  const [mode, setMode] = useState('customer');
  const [phone, setPhone] = useState('9000000001');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [role, setRole] = useState('Owner');

  const submit = (e) => {
    e.preventDefault();
    if (mode === 'staff') { loginStaff(role); return navigate('/admin'); }
    if (!/^\d{10}$/.test(phone)) return toast.error('Enter a 10-digit mobile number.');
    if (!sent) { setSent(true); return toast.success(`Demo OTP: ${DEMO_OTP}`); }
    if (otp !== DEMO_OTP) return toast.error('That OTP is not correct.');
    loginCustomer(phone);
    return navigate(from);
  };

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <AuthBackdrop />
      <div className="safe-pt safe-pb relative z-10 grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <AuthShowcase eyebrow="FUTURE GROW" headline="Crafted with Trust. Priced with Transparency." text="Sign in to see your orders, invoices, certificates and service requests." points={POINTS} />
        <main className="flex min-w-0 flex-col items-center justify-center px-5 py-10 sm:px-8">
          <BlurFade className="w-full max-w-[400px]">
            <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
              <CoinStage size={104} className="-mt-6 mb-1 lg:hidden" />
              <p className="eyebrow mb-2.5 !text-primary">FUTURE GROW</p>
              <h1 className="font-display text-[1.625rem] font-medium tracking-[-0.02em] sm:text-[1.875rem]">Welcome</h1>
              <p className="mt-2 text-sm text-muted-foreground">Demo sign-in. No real SMS is sent.</p>
            </div>
            <div className="surface-hero p-6 sm:p-8">
              <SegmentedControl fullWidth ariaLabel="Sign-in type" value={mode} onChange={setMode} options={[{ value: 'customer', label: 'Customer' }, { value: 'staff', label: 'Staff' }]} className="mb-5" />
              <form onSubmit={submit} className="space-y-5">
                {mode === 'customer' ? (
                  <>
                    <Field label="Mobile number" htmlFor="phone">
                      <div className="relative">
                        <Smartphone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" aria-hidden="true" />
                        <Input id="phone" inputMode="numeric" maxLength={10} className="h-11 pl-10" value={phone} onChange={(e) => { setPhone(e.target.value); setSent(false); }} />
                      </div>
                    </Field>
                    {sent && (
                      <Field label="OTP" htmlFor="otp" hint={`Use ${DEMO_OTP}`}>
                        <div className="relative">
                          <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" aria-hidden="true" />
                          <Input id="otp" inputMode="numeric" maxLength={6} autoFocus className="h-11 pl-10" value={otp} onChange={(e) => setOtp(e.target.value)} />
                        </div>
                      </Field>
                    )}
                  </>
                ) : (
                  <Field label="Staff role" htmlFor="role">
                    <NativeSelect id="role" value={role} onChange={(e) => setRole(e.target.value)}>
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </NativeSelect>
                  </Field>
                )}
                <Button type="submit" size="lg" className="w-full">
                  {mode === 'staff' ? 'Open admin panel' : sent ? 'Verify and sign in' : 'Send OTP'} <ArrowRight aria-hidden="true" />
                </Button>
              </form>
            </div>
            <p className="mt-7 text-center text-sm"><Link to="/" className="font-semibold text-primary hover:underline">Continue browsing as a guest</Link></p>
            <p className="mt-6 flex items-center justify-center gap-2 text-2xs text-subtle-foreground"><ShieldCheck className="size-3" aria-hidden="true" /> Demo only. Real OTP and security need a server.</p>
          </BlurFade>
        </main>
      </div>
    </div>
  );
}
