import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import Button from '../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import { FaFacebook } from 'react-icons/fa';

const Login = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    const result = await signIn(formData);
    setIsLoading(false);
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-white p-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-[480px] flex flex-col items-center bg-white">
        <FaFacebook size={50} className="text-xBlue mb-12 sm:mb-8" />

        <div className="w-full mb-8">
          <h1 className="text-[34px] font-extrabold text-[#0f1419] leading-tight mb-2 sm:text-[28px]">Welcome back</h1>
          <p className="text-[15px] text-[#536471]">Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-2">
          <Input label="Email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="example@email.com" error={errors.email} required />
          <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" error={errors.password} required />

          <div className="mt-4">
            <Button type="submit" variant="primary" size="large" fullWidth disabled={isLoading} className="font-bold text-[17px] py-3.5">
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>
        </form>

        <div className="mt-8 text-center text-[15px] text-[#536471] w-full">
          <p>Don't have an account?{' '}<Link to="/signup" className="text-xBlue hover:underline">Create account</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
