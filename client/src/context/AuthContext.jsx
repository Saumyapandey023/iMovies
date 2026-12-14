import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') || '');
  const [role, setRole] = useState(() => localStorage.getItem('userRole') || 'user');

  const loginUser = ({ token: newToken, email, role: incomingRole }) => {
    const resolvedRole =
      incomingRole || (email?.toLowerCase().includes('admin') ? 'admin' : 'user');

    localStorage.setItem('token', newToken);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userRole', resolvedRole);

    setToken(newToken);
    setUserEmail(email);
    setRole(resolvedRole);
  };

  const logoutUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    setToken('');
    setUserEmail('');
    setRole('user');
  };

  return (
    <AuthContext.Provider value={{ token, userEmail, role, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);