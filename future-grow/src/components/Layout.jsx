import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, Suspense } from 'react';
import {
  LayoutDashboard, Gem, ShoppingBag, Gift, ReceiptText, Truck, PenTool, Coins, BadgeCheck, Repeat,
  UserRound, LogOut, LogIn, Menu, ArrowUpRight, Home, ScrollText, MessageSquareWarning, Phone,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '@/store/auth';
import { useStore } from '@/store';
import { LogoMark, Wordmark, RouteFallback } from '@/components/system';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Disclaimers } from '@/components/shop/parts';
import { cn } from '@/lib/utils';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'My FG', icon: LayoutDashboard },
  { to: '/collections', label: 'Shop', icon: Gem },
  { to: '/cart', label: 'Cart', icon: ShoppingBag },
  { to: '/refer', label: 'Refer', icon: Gift },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
];

const NAV_GROUPS = [
  { label: 'Overview', items: [
    { to: '/', label: 'Home', icon: Home },
    { to: '/dashboard', label: 'My account', icon: LayoutDashboard },
    { to: '/cart', label: 'Cart', icon: ShoppingBag },
    { to: '/orders', label: 'Orders & invoices', icon: ReceiptText },
  ] },
  { label: 'Jewellery', items: [
    { to: '/collections', label: 'Collections', icon: Gem },
    { to: '/custom-order', label: 'Custom order', icon: PenTool },
    { to: '/gold-rate', label: 'Gold rate', icon: Coins },
    { to: '/track', label: 'Track orders', icon: Truck },
    { to: '/verify', label: 'Verify your jewellery', icon: BadgeCheck },
  ] },
  { label: 'Customer care', items: [
    { to: '/exchange', label: 'Exchange & buy-back', icon: Repeat },
    { to: '/refer', label: 'Refer a friend', icon: Gift },
    { to: '/grievance', label: 'Grievance', icon: MessageSquareWarning },
    { to: '/policies', label: 'Policies', icon: ScrollText },
    { to: '/contact', label: 'Contact', icon: Phone },
  ] },
  { label: 'Account', items: [{ to: '/profile', label: 'Profile', icon: UserRound }] },
];

function SideNavItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors lg:h-9',
          isActive
            ? 'bg-primary-soft text-foreground shadow-[0_0_0_1px_var(--primary-soft)_inset]'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute top-2.5 bottom-2.5 left-0 w-0.5 rounded-full bg-gold-metal" aria-hidden="true" />}
          <Icon className={cn('size-4 shrink-0', isActive ? 'text-primary' : '')} aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

function NavGroups({ onNavigate }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-7">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2.5 px-3 text-[0.625rem] font-semibold tracking-[0.18em] text-subtle-foreground uppercase">{group.label}</p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => <SideNavItem key={item.to} item={item} onNavigate={onNavigate} />)}
          </div>
        </div>
      ))}
    </nav>
  );
}

function MemberBadge({ user }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.625rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
      <span className="size-1.5 rounded-full bg-success" aria-hidden="true" /> {user ? 'Customer' : 'Guest'} · Demo
    </span>
  );
}

function UserCard({ user, name, onLogout, onNavigate }) {
  if (!user) {
    return (
      <Button asChild className="w-full"><Link to="/login" onClick={onNavigate}><LogIn /> Sign in with OTP</Link></Button>
    );
  }
  return (
    <div className="rounded-xl border border-border bg-elevated/50 p-3.5">
      <Link to="/profile" onClick={onNavigate} className="flex min-w-0 items-center gap-3 rounded-lg">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-gold bg-primary-soft text-xs font-semibold text-primary" aria-hidden="true">
          {name.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="mb-0.5 block truncate text-sm font-semibold text-foreground">{name}</span>
          <MemberBadge user={user} />
        </span>
      </Link>
      <Button variant="ghost" size="sm" onClick={onLogout} className="mt-3 w-full justify-start text-muted-foreground">
        <LogOut /> Sign out
      </Button>
    </div>
  );
}

function Announcement() {
  const { announcement } = useStore();
  const [open, setOpen] = useState(() => {
    try { return sessionStorage.getItem('fg_announcement') !== announcement.title; } catch { return true; }
  });
  if (!announcement.active || !open) return null;
  const close = () => {
    try { sessionStorage.setItem('fg_announcement', announcement.title); } catch { /* ignore */ }
    setOpen(false);
  };
  return (
    <Dialog open onOpenChange={(v) => !v && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <p className="eyebrow">Announcement</p>
          <DialogTitle className="font-display text-2xl font-medium">{announcement.title}</DialogTitle>
          <DialogDescription>{announcement.text}</DialogDescription>
        </DialogHeader>
        <Button asChild onClick={close}><Link to="/collections/bridal">See the collection</Link></Button>
        <Button variant="ghost" onClick={close}>Close</Button>
      </DialogContent>
    </Dialog>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const store = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const customer = user?.role === 'customer' ? store.customers.find((c) => c.id === user.id) : null;
  const name = customer?.name || user?.staffRole || '';

  return (
    <div className="min-h-dvh">
      {/* ── Desktop sidebar ─────────────────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] flex-col border-r border-border bg-surface/55 backdrop-blur-xl lg:flex">
        <Link to="/" className="flex items-center gap-3 px-6 pt-7 pb-9">
          <LogoMark size={34} />
          <Wordmark subtitle="Gold & diamonds" />
        </Link>
        <div className="flex-1 overflow-y-auto px-3.5">
          <NavGroups />
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="mt-7 flex h-9 items-center justify-between rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-border-gold hover:text-foreground"
            >
              Admin console <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="p-3.5">
          <UserCard user={user} name={name} onLogout={logout} />
        </div>
      </aside>

      {/* ── Mobile / tablet top bar ─────────────────────────────────── */}
      <header className="safe-pt sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl lg:hidden">
        <div className="flex h-[var(--header-h)] items-center justify-between gap-3 px-5">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-3">
            <LogoMark size={30} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-display text-base leading-tight font-medium tracking-[-0.01em]">FUTURE GROW</span>
              <MemberBadge user={user} />
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            {user?.role === 'admin' && (
              <Button asChild variant="outline" size="sm">
                <Link to="/admin">Admin <ArrowUpRight aria-hidden="true" /></Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" aria-label="Profile" onClick={() => navigate('/profile')}>
              <UserRound />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[86%] max-w-xs gap-0 p-0">
          <div className="flex items-center gap-3 px-6 pt-6 pb-7">
            <LogoMark size={32} />
            <div className="min-w-0">
              <SheetTitle className="truncate font-display text-base font-medium tracking-[-0.01em]">FUTURE GROW</SheetTitle>
              <SheetDescription className="sr-only">All destinations</SheetDescription>
              <MemberBadge user={user} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3.5">
            <NavGroups onNavigate={closeMenu} />
          </div>
          <div className="p-3.5">
            <UserCard user={user} name={name} onNavigate={closeMenu} onLogout={() => { closeMenu(); logout(); }} />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <main className="pb-nav lg:pb-10 lg:pl-[var(--sidebar-w)]">
        <motion.div
            key={location.pathname}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
            <Disclaimers />
        </motion.div>
      </main>

      {/* ── Mobile bottom navigation ────────────────────────────────── */}
      <nav
        aria-label="Primary"
        className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/85 backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-[var(--bottom-nav-h)] max-w-xl grid-cols-5 px-1">
          {PRIMARY_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'relative flex flex-col items-center justify-center gap-1 rounded-lg text-[0.625rem] font-medium tracking-[0.02em] transition-colors',
                  isActive ? 'text-foreground' : 'text-subtle-foreground hover:text-muted-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition-colors', isActive && 'bg-primary-soft text-primary shadow-[0_0_0_1px_var(--primary-soft)_inset]')}>
                    <Icon className="size-[1.125rem]" aria-hidden="true" strokeWidth={isActive ? 2.1 : 1.75} />
                  </span>
                  {label}{to === '/cart' && store.cart.length ? ` (${store.cart.length})` : ''}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {user?.role === 'customer' && <Announcement />}
    </div>
  );
}
