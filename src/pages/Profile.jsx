import toast from 'react-hot-toast';
import { toggleFollow } from '../services/followService';
import { useState, useEffect, useCallback } from 'react';
import { FiArrowLeft, FiCamera, FiCalendar } from 'react-icons/fi';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { getUserPosts } from '../services/postService';
import { useParams, useNavigate } from 'react-router-dom';
import CreatePostModal from '../components/CreatePostModal';
import { getLoggedUser, uploadPhoto, uploadCoverPhoto, getUserById } from '../services/userService';

const Profile = () => {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const isOwnProfile = !id || id === currentUser?._id;

  const fetchProfileData = useCallback(async () => {
    try {
      setLoading(true);
      if (isOwnProfile) {
        try {
          const userData = await getLoggedUser();
          console.log('[Profile] Logged user data:', JSON.stringify(userData.user || userData, null, 2));
          setProfileUser(userData.user);
        } catch {
          setProfileUser(currentUser);
        }
      } else {
        try {
          const userData = await getUserById(id);
          setProfileUser(userData.user || userData);
        } catch {
          setProfileUser(null);
        }
      }
      const userId = isOwnProfile ? currentUser?._id : id;
      if (userId) {
        try {
          const postsData = await getUserPosts(userId);
          const fetchedPosts = postsData.posts || [];
          setPosts(fetchedPosts);
          if (!isOwnProfile) {
            setProfileUser(prev => {
              if (prev) return prev;
              if (fetchedPosts.length > 0 && fetchedPosts[0].user) {
                return fetchedPosts[0].user;
              }
              return { _id: id, name: 'User' };
            });
          }
        } catch {
          setPosts([]);
          if (!isOwnProfile) {
            setProfileUser(prev => prev || { _id: id, name: 'User' });
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id, isOwnProfile, currentUser]);

  useEffect(() => {
    if (profileUser?.followers && currentUser) {
      setIsFollowing(profileUser.followers.includes(currentUser._id));
    }
  }, [profileUser, currentUser]);

  const handleFollow = async () => {
    if (followLoading) return;
    setFollowLoading(true);
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    try {
      await toggleFollow(id);
    } catch {
      setIsFollowing(wasFollowing);
      toast.error('An error occurred');
    } finally {
      setFollowLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image size must be less than 4MB');
      return;
    }
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      await uploadPhoto(formData);
      toast.success('Photo updated successfully');
      fetchProfileData();
    } catch (err) {
      toast.error('Failed to update photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image size must be less than 4MB');
      return;
    }
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append('cover', file);
      await uploadCoverPhoto(formData);
      toast.success('Cover photo updated');
      fetchProfileData();
    } catch (err) {
      console.error('[Cover Upload Error] Status:', err?.response?.status, 'Data:', JSON.stringify(err?.response?.data));
      toast.error(err?.response?.data?.message || 'Failed to update cover photo');
    } finally {
      setUploadingCover(false);
    }
  };

  const displayUser = profileUser || currentUser;

  if (loading) {
    return (
      <div className="min-h-screen">
        <header className="flex items-center p-4 border-b border-[#eff3f4] sticky top-0 bg-white/85 backdrop-blur-[12px] z-10 gap-4">
          <button className="flex items-center justify-center p-2 rounded-full border-none bg-transparent cursor-pointer transition-colors duration-150 text-[#0f1419] hover:bg-black/5" onClick={() => navigate(-1)}><FiArrowLeft size={20} /></button>
          <h1 className="text-xl font-extrabold text-[#0f1419] m-0">Profile</h1>
        </header>
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <header className="flex items-center p-4 border-b border-[#eff3f4] sticky top-0 bg-white/85 backdrop-blur-[12px] z-10 gap-4">
        <button className="flex items-center justify-center p-2 rounded-full border-none bg-transparent cursor-pointer transition-colors duration-150 text-[#0f1419] hover:bg-black/5" onClick={() => navigate(-1)}><FiArrowLeft size={20} /></button>
        <div className="flex flex-col">
          <h1 className="text-xl font-extrabold text-[#0f1419] m-0">{displayUser?.name || 'Profile'}</h1>
          <span className="text-[13px] text-[#536471] font-normal">{posts.length} {posts.length === 1 ? 'post' : 'posts'}</span>
        </div>
      </header>
      <div className="relative h-[200px] md:h-[150px] overflow-hidden group">
        {(displayUser?.coverPhoto || displayUser?.cover || displayUser?.coverImage || displayUser?.coverPic) ? (
          <img className="w-full h-full object-cover block" src={displayUser.coverPhoto || displayUser.cover || displayUser.coverImage || displayUser.coverPic} alt="Cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1d9bf0] via-[#0d6ebd] to-[#0a4f8a]"></div>
        )}
        {isOwnProfile && (
          <label className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-5 py-2.5 bg-black/60 text-white rounded-full cursor-pointer text-sm font-semibold opacity-0 transition-opacity duration-150 z-[2] group-hover:opacity-100" title="Change cover photo">
            <FiCamera size={22} />
            <span>Change cover</span>
            <input type="file" accept="image/*" onChange={handleCoverUpload} hidden disabled={uploadingCover} />
          </label>
        )}
      </div>
      <div className="px-4 -mt-9 md:-mt-7">
        <div className="flex justify-between items-end mb-4">
          <div className="w-[120px] h-[120px] md:w-[90px] md:h-[90px] rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center border-4 border-white relative overflow-hidden shrink-0 group/photo">
            {displayUser?.photo ? (
              <img src={displayUser.photo} alt={displayUser.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-extrabold text-5xl md:text-4xl">{displayUser?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            )}
            {isOwnProfile && (
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center text-white cursor-pointer opacity-0 transition-opacity duration-150 rounded-full group-hover/photo:opacity-100" title="Change photo">
                <FiCamera size={20} />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden disabled={uploadingPhoto} />
              </label>
            )}
          </div>
          {!isOwnProfile && (
            <button 
              className={`mt-auto self-start px-5 py-2 rounded-full font-bold text-sm cursor-pointer transition-all duration-150 ${isFollowing ? 'bg-transparent text-[#0f1419] border border-[#eff3f4] hover:bg-[#f4212e0f] hover:border-[#f4212e] hover:text-[#f4212e]' : 'bg-[#0f1419] text-white border border-[#0f1419] hover:opacity-85'}`} 
              onClick={handleFollow} 
              disabled={followLoading}
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
        <div className="pb-4 border-b border-[#eff3f4]">
          <h2 className="text-xl font-extrabold m-0 mb-0.5">{displayUser?.name || 'User'}</h2>
          {displayUser?.email && <p className="text-[15px] text-[#536471] m-0 mb-2 justify-self-start">@{displayUser.email.split('@')[0]}</p>}
          {displayUser?.dateOfBirth && (
            <div className="flex items-center gap-1.5 text-[15px] text-[#536471] mt-3 mb-3">
              <FiCalendar size={16} className="shrink-0" />
              <span>Born {new Date(displayUser.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          )}
          <div className="flex gap-4 mt-3 text-[15px]">
            <span className="text-[#536471] cursor-pointer hover:underline transition-colors"><span className="font-bold text-[#0f1419]">{displayUser?.following?.length || 0}</span> Following</span>
            <span className="text-[#536471] cursor-pointer hover:underline transition-colors"><span className="font-bold text-[#0f1419]">{displayUser?.followers?.length || 0}</span> Followers</span>
          </div>
        </div>
      </div>
      <div className="flex border-b border-[#eff3f4]">
        <button className="flex-1 py-4 text-center font-bold text-[15px] bg-transparent border-none cursor-pointer relative transition-colors duration-150 text-[#0f1419] hover:bg-black/5 after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[60px] after:h-1 after:bg-xBlue after:rounded-full">Posts</button>
      </div>
      <div className="min-h-[200px]">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-[#536471] text-center">
            <h3 className="text-xl font-extrabold text-[#0f1419] m-0 mb-2">No posts yet</h3>
            <p className="m-0 text-[15px] max-w-[280px] text-[#536471]">{isOwnProfile ? "You haven't posted anything yet!" : "This user hasn't posted anything yet."}</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post._id} post={post} onPostUpdated={fetchProfileData} onPostDeleted={handlePostDeleted} />
          ))
        )}
      </div>
      {showCreatePost && (
        <CreatePostModal onClose={() => setShowCreatePost(false)} onPostCreated={fetchProfileData} />
      )}
    </div>
  );
};

export default Profile;
