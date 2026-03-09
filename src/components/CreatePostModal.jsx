import { FiX, FiImage } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { createPost } from '../services/postService';
import { useState } from 'react';

const CreatePostModal = ({ onClose, onPostCreated }) => {
  const { user } = useAuth();
  const [imagePreview, setImagePreview] = useState(null);
  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [image, setImage] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast.error('Image size must be less than 4MB');
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim() && !image) {
      toast.error('Write something or add an image');
      return;
    }
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('body', body.trim());
      if (image) formData.append('image', image);
      await createPost(formData);
      toast.success('Post published successfully');
      if (onPostCreated) onPostCreated();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish post');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center z-[1000] animate-in fade-in duration-150 sm:items-start sm:pt-14" onClick={onClose}>
      <div 
        className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[600px] sm:rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.2)] flex flex-col animate-in slide-in-from-bottom-4 sm:slide-in-from-top-8 duration-200 overflow-hidden" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 sticky top-0 bg-white/85 backdrop-blur-md z-10">
          <div className="flex items-center">
            <button 
              className="w-9 h-9 flex items-center justify-center rounded-full text-[#0f1419] hover:bg-black/10 transition-colors outline-none cursor-pointer -ml-2" 
              onClick={onClose}
            >
              <FiX size={22} />
            </button>
          </div>
          
          <div className="sm:hidden">
            <button 
              type="button"
              onClick={handleSubmit}
              className="bg-xBlue hover:bg-xDarkBlue text-white rounded-full font-bold px-4 py-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm" 
              disabled={isLoading || (!body.trim() && !image)}
            >
              {isLoading ? 'Publishing...' : 'Post'}
            </button>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col mt-2">
          <div className="flex gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#eff3f4] flex items-center justify-center shrink-0 overflow-hidden">
              {user?.photo ? (
                <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#536471] font-bold text-lg">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
              )}
            </div>
            <div className="flex-1 pt-1 flex flex-col min-h-[120px]">
              <textarea 
                className="w-full border-none outline-none text-xl font-normal resize-none text-[#0f1419] bg-transparent placeholder:text-[#536471] flex-1 pb-4" 
                placeholder="What is happening?!" 
                value={body} 
                onChange={(e) => setBody(e.target.value)} 
                rows={4} 
                autoFocus 
              />
              
              {imagePreview && (
                <div className="relative mt-2 mb-2 rounded-2xl overflow-hidden max-h-[400px] w-full border border-[#eff3f4]">
                  <button 
                    type="button" 
                    className="absolute top-2 right-2 w-8 h-8 bg-black/75 hover:bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center cursor-pointer transition-colors" 
                    onClick={removeImage}
                  >
                    <FiX size={18} />
                  </button>
                  <img src={imagePreview} alt="Preview" className="w-full h-full max-h-[400px] object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer (Actions) */}
        <div className="border-t border-[#eff3f4] px-4 py-3 pb-8 sm:pb-3 flex items-center justify-between sticky bottom-0 bg-white">
          <div className="flex gap-2 text-xBlue -ml-2">
            <label 
              className="flex items-center justify-center w-9 h-9 rounded-full cursor-pointer hover:bg-xBlue/10 transition-colors" 
              title="Media"
            >
              <FiImage size={20} />
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>
          </div>
          <button 
            type="button" 
            onClick={handleSubmit}
            className="hidden sm:inline-flex items-center justify-center bg-xBlue hover:bg-xDarkBlue text-white rounded-full font-bold px-4 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[15px] min-w-[72px]" 
            disabled={isLoading || (!body.trim() && !image)}
          >
            {isLoading ? 'Publishing...' : 'Post'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
