import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from '@/store/auth';
import { CoinLoader } from '@/components/system/pv-coin';
import Layout from '@/components/Layout';
import AdminLayout, { canOpen } from '@/components/AdminLayout';
import MotionShell from '@/components/system/motion-shell';

const page = (load) => lazy(load);
const Login = page(() => import('@/pages/Login'));
const HomePage = page(() => import('@/pages/Home'));
const Dashboard = page(() => import('@/pages/Dashboard'));
const Collections = page(() => import('@/pages/Collections'));
const Product = page(() => import('@/pages/Product'));
const Cart = page(() => import('@/pages/Cart'));
const Checkout = page(() => import('@/pages/Checkout'));
const Orders = page(() => import('@/pages/Orders'));
const Track = page(() => import('@/pages/Track'));
const CustomOrder = page(() => import('@/pages/CustomOrder'));
const GoldRate = page(() => import('@/pages/GoldRate'));
const Verify = page(() => import('@/pages/Verify'));
const Exchange = page(() => import('@/pages/Exchange'));
const Refer = page(() => import('@/pages/Refer'));
const Grievance = page(() => import('@/pages/Grievance'));
const Policies = page(() => import('@/pages/Info').then((m) => ({ default: m.Policies })));
const Contact = page(() => import('@/pages/Info').then((m) => ({ default: m.Contact })));
const Profile = page(() => import('@/pages/Info').then((m) => ({ default: m.Profile })));

const admin = (name) => page(() => import('@/pages/admin').then((m) => ({ default: m[name] })));
const ADMIN = [
  ['', admin('Overview')], ['orders', admin('Orders')], ['requests', admin('Requests')],
  ['customers', admin('Customers')], ['catalogue', admin('Catalogue')], ['grievances', admin('Grievances')],
  ['gold-rate', admin('GoldRateAdmin')], ['invoices', admin('Invoices')], ['exports', admin('Exports')],
  ['analytics', admin('Analytics')], ['announcements', admin('Announcements')], ['staff', admin('Staff')],
  ['settings', admin('PolicySettings')],
];

const Loading = () => <div className="flex h-dvh items-center justify-center"><CoinLoader /></div>;

function Customer({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user?.role !== 'customer') return <Navigate to="/login" state={{ from: pathname }} replace />;
  return children;
}

function Staff({ path, children }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;
  if (!canOpen(user.staffRole, path)) return <Navigate to="/admin" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionShell>
        <AuthProvider>
          <Toaster position="top-center" toastOptions={{ style: { borderRadius: '12px', fontSize: '13px', background: 'var(--overlay)', color: 'var(--foreground)', border: '1px solid var(--border-strong)' } }} />
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="collections" element={<Collections />} />
                <Route path="collections/:collectionId" element={<Collections />} />
                <Route path="product/:sku" element={<Product />} />
                <Route path="cart" element={<Cart />} />
                <Route path="custom-order" element={<CustomOrder />} />
                <Route path="gold-rate" element={<GoldRate />} />
                <Route path="verify" element={<Verify />} />
                <Route path="policies" element={<Policies />} />
                <Route path="contact" element={<Contact />} />
                {[['dashboard', Dashboard], ['checkout', Checkout], ['orders', Orders], ['track', Track], ['exchange', Exchange], ['refer', Refer], ['grievance', Grievance], ['profile', Profile]].map(([path, C]) => (
                  <Route key={path} path={path} element={<Customer><C /></Customer>} />
                ))}
              </Route>
              <Route path="/admin" element={<Staff path="/admin"><AdminLayout /></Staff>}>
                {ADMIN.map(([path, C]) => (
                  <Route key={path || 'index'} {...(path ? { path } : { index: true })} element={<Staff path={path ? `/admin/${path}` : '/admin'}><C /></Staff>} />
                ))}
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </MotionShell>
    </BrowserRouter>
  );
}
