import Explore from './pages/Explore';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Profile from './pages/Profile';
import { AuthProvider } from './context/AuthContext';
import ChangePassword from './pages/ChangePassword';
import Layout from './components/Layout';
import Login from './pages/Login';
import Bookmarks from './pages/Bookmarks';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';
import Notifications from './pages/Notifications';
import PostDetails from './pages/PostDetails';
import SignUp from './pages/SignUp';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/" element={<ProtectedRoute><Layout><Home /></Layout></ProtectedRoute>} />
          <Route path="/post/:id" element={<ProtectedRoute><Layout><PostDetails /></Layout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/profile/:id" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Layout><Notifications /></Layout></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Layout><Explore /></Layout></ProtectedRoute>} />
          <Route path="/bookmarks" element={<ProtectedRoute><Layout><Bookmarks /></Layout></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute><Layout><ChangePassword /></Layout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#ffffff',
              color: '#0f1419',
              border: '1px solid #eff3f4',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '15px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            },
            success: { iconTheme: { primary: '#00ba7c', secondary: 'white' } },
            error: { iconTheme: { primary: '#f4212e', secondary: 'white' } }
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
