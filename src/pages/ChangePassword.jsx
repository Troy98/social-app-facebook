import toast from 'react-hot-toast';
import Button from '../components/Button';
import { changePassword } from '../services/authService';
import { useState } from 'react';
import Input from '../components/Input';
import { useNavigate } from 'react-router-dom';

const ChangePassword = () => {
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ password: '', newPassword: '', confirmNewPassword: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.password) newErrors.password = 'Current password is required';
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (!formData.confirmNewPassword) {
      newErrors.confirmNewPassword = 'Please confirm your new password';
    } else if (formData.newPassword !== formData.confirmNewPassword) {
      newErrors.confirmNewPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      await changePassword({ password: formData.password, newPassword: formData.newPassword });
      toast.success('Password changed successfully');
      navigate('/');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[rgba(29,155,240,0.05)] to-[rgba(29,155,240,0.1)] sm:p-4">
      <div className="w-full max-w-[480px] bg-white rounded-2xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.1)] border border-[#eff3f4] sm:p-6">
        <div className="text-center mb-8">
          <h1 className="text-[32px] font-extrabold text-[#0f1419] mb-2 sm:text-2xl">Change Password</h1>
          <p className="text-[15px] text-[#536471]">Update your account password</p>
        </div>
        <form onSubmit={handleSubmit} className="w-full">
          <Input label="Current password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" error={errors.password} required />
          <Input label="New password" type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} placeholder="••••••••" error={errors.newPassword} required />
          <Input label="Confirm new password" type="password" name="confirmNewPassword" value={formData.confirmNewPassword} onChange={handleChange} placeholder="••••••••" error={errors.confirmNewPassword} required />
          <div className="mt-6 flex flex-col gap-3">
            <Button type="submit" variant="primary" size="large" fullWidth disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update password'}
            </Button>
            <Button type="button" variant="text" size="medium" fullWidth onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
