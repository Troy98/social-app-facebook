import toast from 'react-hot-toast';
import { createContext, useContext, useState, useEffect } from 'react';
import { signIn as signInService, signUp as signUpService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    toast.success('Signed out successfully');
  };

  const signUp = async (userData) => {
    try {
      const data = await signUpService(userData);
      toast.success('Account created successfully! You can sign in now.');
      return { success: true, data };
    } catch (error) {
      console.log('Sign up error full:', error);
      console.log('Sign up error response:', error.response?.data);
      console.log('Sign up error status:', error.response?.status);
      let message = 'An error occurred while creating the account';
      if (error.code === 'ECONNABORTED') {
        message = 'Connection timed out - please try again';
      } else if (!error.response) {
        message = 'Cannot connect to the server - check your internet connection';
      } else {
        const responseData = error.response?.data;
        const status = error.response?.status;
        if (status === 502 || status === 503) {
          message = 'Server is unavailable - try again later';
        } else if (responseData?.error?.message) {
          message = responseData.error.message;
        } else if (responseData?.error) {
          message = typeof responseData.error === 'string' ? responseData.error : JSON.stringify(responseData.error);
        } else if (responseData?.message) {
          message = responseData.message;
        } else if (responseData?.errors) {
          const firstError = responseData.errors[0];
          message = firstError?.msg || firstError?.message || JSON.stringify(firstError);
        } else if (responseData) {
          message = typeof responseData === 'string' ? responseData : `Error (${status}): ${JSON.stringify(responseData)}`;
        } else {
          message = `Server error: ${status}`;
        }
      }
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const signIn = async (credentials) => {
    try {
      const data = await signInService(credentials);
      const userToken = data?.data?.token || data?.token;
      const userData = data?.data?.user || data?.user;
      if (!userToken) {
        throw new Error('No token received from server');
      }
      localStorage.setItem('token', userToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(userToken);
      setUser(userData);
      toast.success('Signed in successfully');
      return { success: true, data };
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Incorrect login credentials';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const value = { user, token, loading, signUp, signIn, signOut, isAuthenticated: !!token };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
