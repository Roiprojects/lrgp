import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
}

export const useAdminAuth = () => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedAdmin = localStorage.getItem('admin_user');
      if (savedAdmin && savedAdmin !== 'undefined' && savedAdmin !== 'null') {
        const parsed = JSON.parse(savedAdmin);
        if (parsed && typeof parsed === 'object' && parsed.id) {
          setAdminUser(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved admin user from localStorage:', e);
      localStorage.removeItem('admin_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const cleanUsername = (username || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanUsername || !cleanPassword) {
      return { success: false, error: 'Please enter username and password.' };
    }

    try {
      // 1. Authenticate directly against PostgreSQL backend (/auth/v1/token -> public.admin_users + bcrypt)
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanUsername,
        password: cleanPassword,
      });

      if (!authError && authData?.user) {
        const userObj: AdminUser = {
          id: authData.user.id,
          username: authData.user.username || cleanUsername,
          email: authData.user.email || 'admin@lakshmigoldpalace.com',
        };
        setAdminUser(userObj);
        localStorage.setItem('admin_user', JSON.stringify(userObj));
        return { success: true };
      }

      // 2. Direct table lookup fallback (only if auth endpoint is unavailable in static preview)
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', cleanUsername)
        .maybeSingle();

      if (!error && data) {
        let passwordValid = false;
        if (data.password_hash && /^\$2[aby]\$/.test(data.password_hash)) {
          try {
            const bcrypt = await import('bcryptjs');
            passwordValid = await bcrypt.default.compare(cleanPassword, data.password_hash);
          } catch {
            passwordValid = false;
          }
        } else {
          passwordValid = cleanPassword === data.password_hash;
        }

        if (passwordValid) {
          const userObj: AdminUser = {
            id: data.id,
            username: data.username,
            email: data.email || 'admin@lakshmigoldpalace.com',
          };
          setAdminUser(userObj);
          localStorage.setItem('admin_user', JSON.stringify(userObj));
          return { success: true };
        }
      }

      return { success: false, error: 'Invalid username or password.' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Authentication service unavailable. Please try again.' };
    }
  };

  const logout = () => {
    setAdminUser(null);
    localStorage.removeItem('admin_user');
  };

  return {
    adminUser,
    loading,
    login,
    logout,
    isAuthenticated: !!adminUser
  };
};
