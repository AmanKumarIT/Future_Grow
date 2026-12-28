/** Demo sign-in. Any mobile number works with OTP 123456. Not real security. */
import { createContext, useContext, useState } from 'react';

export const DEMO_OTP = '123456';
export const ROLES = ['Owner', 'Catalogue staff', 'Sales staff', 'Accounts', 'Grievance officer'];

const Ctx = createContext(null);
const KEY = 'fg_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  });
  const save = (u) => {
    setUser(u);
    try { u ? sessionStorage.setItem(KEY, JSON.stringify(u)) : sessionStorage.removeItem(KEY); } catch { /* memory only */ }
  };
  const value = {
    user,
    loginCustomer: (phone) => save({ id: 'c1', role: 'customer', phone }),
    loginStaff: (staffRole) => save({ id: 'staff', role: 'admin', staffRole }),
    logout: () => save(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
