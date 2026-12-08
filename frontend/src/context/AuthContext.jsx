import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export function AuthProvider({children}) {
  const [session,setSession] = useState(()=> {
    try { return JSON.parse(localStorage.getItem('medislot-session')) || {user:null,token:null,role:null}; }
    catch { return {user:null,token:null,role:null}; }
  });
  const login = (data) => {
    const next = { user:data.user, token:data.token, role:data.user.role };
    setSession(next); localStorage.setItem('medislot-session',JSON.stringify(next));
  };
  const logout = () => {
    const empty = {user:null,token:null,role:null}; setSession(empty); localStorage.removeItem('medislot-session');
  };
  return <AuthContext.Provider value={{...session,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
