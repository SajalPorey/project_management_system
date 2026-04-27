import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { connectSocket, disconnectSocket } from '../socket/socket';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data);
      connectSocket(data.data.user_id);
    } catch (err) {
      setUser(null);
      disconnectSocket();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
    return () => disconnectSocket();
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    await fetchMe();
    return data;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
