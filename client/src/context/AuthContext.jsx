import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('synapse_token');
    if (savedToken && savedToken.startsWith('synapse_jwt_')) {
      localStorage.removeItem('synapse_token');
      localStorage.removeItem('synapse_user');
      return null;
    }
    return savedToken || null;
  });

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('synapse_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        localStorage.removeItem('synapse_user');
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('synapse_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('synapse_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('synapse_token', token);
    } else {
      localStorage.removeItem('synapse_token');
    }
  }, [token]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email: email.trim(),
      password,
    });

    if (data?.success && data?.user && data?.token) {
      setUser(data.user);
      setToken(data.token);
      return { success: true, user: data.user };
    }

    throw new Error(data?.message || 'Authentication failed.');
  };

  const register = async ({ name, email, password, role }) => {
    const { data } = await api.post('/auth/register', {
      name: name.trim(),
      email: email.trim(),
      password,
      role: role || 'student',
    });

    if (data?.success && data?.user && data?.token) {
      setUser(data.user);
      setToken(data.token);
      return { success: true, user: data.user };
    }

    throw new Error(data?.message || 'Registration failed.');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('synapse_user');
    localStorage.removeItem('synapse_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'guest',
        token,
        isAuthenticated: !!user && !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
