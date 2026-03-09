import Button from '../components/Button';
import { useState } from 'react';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { FaFacebook } from 'react-icons/fa';

const SignUp = () => {
  const { signUp } = useAuth();
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', username: '', email: '', password: '', rePassword: '', dateOfBirth: '', gender: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.rePassword) {
      newErrors.rePassword = 'Please confirm your password';
    } else if (formData.password !== formData.rePassword) {
      newErrors.rePassword = 'Passwords do not match';
    }
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    const result = await signUp(formData);
    setIsLoading(false);
    if (result.success) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-white p-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-[480px] flex flex-col items-center bg-white">
        <FaFacebook size={50} className="text-xBlue mb-12 sm:mb-8" />

        <div className="w-full mb-8">
          <h1 className="text-[34px] font-extrabold text-[#0f1419] leading-tight mb-2 sm:text-[28px]">Create your account</h1>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-2">
          <Input label="Full name" type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your name" error={errors.name} required />
          <Input label="Username" type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Choose a username" error={errors.username} required />
          <Input label="Email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="example@email.com" error={errors.email} required />
          <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" error={errors.password} required />
          <Input label="Confirm password" type="password" name="rePassword" value={formData.rePassword} onChange={handleChange} placeholder="••••••••" error={errors.rePassword} required />
          <Input label="Date of birth" type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} error={errors.dateOfBirth} required />

          <div className="w-full mb-6 relative">
            <label className="block text-[15px] font-bold text-[#0f1419] mb-2 leading-none">Gender <span className="text-[#f4212e]">*</span></label>
            <div className={`flex gap-4 border rounded bg-white transition-all duration-150 p-3.5 ${errors.gender ? 'border-[#f4212e]' : 'border-[#cfd9de] hover:border-[#0f1419]'}`}>
              <label className="flex items-center gap-2 cursor-pointer text-[15px] text-[#0f1419] w-1/2">
                <input type="radio" name="gender" value="male" checked={formData.gender === 'male'} onChange={handleChange} className="w-[18px] h-[18px] cursor-pointer accent-xBlue" />
                <span>Male</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[15px] text-[#0f1419] w-1/2">
                <input type="radio" name="gender" value="female" checked={formData.gender === 'female'} onChange={handleChange} className="w-[18px] h-[18px] cursor-pointer accent-xBlue" />
                <span>Female</span>
              </label>
            </div>
            {errors.gender && <span className="block mt-1 text-sm text-[#f4212e]">{errors.gender}</span>}
          </div>

          <div className="mt-4">
            <Button type="submit" variant="primary" size="large" fullWidth disabled={isLoading} className="font-bold text-[17px] py-3.5">
              {isLoading ? 'Creating...' : 'Create account'}
            </Button>
          </div>
        </form>

        <div className="mt-8 text-center text-[15px] text-[#536471] w-full">
          <p>Already have an account?{' '}<Link to="/login" className="text-xBlue hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
