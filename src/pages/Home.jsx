import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiFeather } from 'react-icons/fi';
import PostCard from '../components/PostCard';
import { getAllPosts, getHomeFeed } from '../services/postService';
import CreatePostModal from '../components/CreatePostModal';
import { useLayoutRefresh } from '../components/Layout';

const Home = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [loading, setLoading] = useState(true);
  const refreshKey = useLayoutRefresh();
  const [activeTab, setActiveTab] = useState('forYou');
  const [error, setError] = useState(null);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let data;
      if (activeTab === 'following') {
        data = await getHomeFeed({ only: 'following', limit: 50 });
      } else {
        data = await getAllPosts(50);
      }
      setPosts(data.posts || data.list || data.data || []);
    } catch (err) {
      setError('Failed to load posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts, refreshKey]);

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-white/85 backdrop-blur-[12px] border-b border-[#eff3f4] p-4 z-10">
        <h1 className="text-xl font-extrabold text-[#0f1419]">Home</h1>
      </header>
      <div className="flex border-b border-[#eff3f4]">
        <button 
          className={`flex-1 py-3.5 bg-transparent border-none text-[15px] cursor-pointer relative transition-all duration-150 hover:bg-black/5 ${activeTab === 'forYou' ? 'text-[#0f1419] font-bold after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-14 after:h-1 after:rounded-full after:bg-xBlue' : 'text-[#536471] font-semibold'}`} 
          onClick={() => setActiveTab('forYou')}
        >
          For you
        </button>
        <button 
          className={`flex-1 py-3.5 bg-transparent border-none text-[15px] cursor-pointer relative transition-all duration-150 hover:bg-black/5 ${activeTab === 'following' ? 'text-[#0f1419] font-bold after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-14 after:h-1 after:rounded-full after:bg-xBlue' : 'text-[#536471] font-semibold'}`} 
          onClick={() => setActiveTab('following')}
        >
          Following
        </button>
      </div>
      <div className="flex items-center gap-4 p-4 border-b border-[#eff3f4] cursor-pointer transition-colors duration-150 hover:bg-black/2" onClick={() => setShowCreatePost(true)}>
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 overflow-hidden">
          {user?.photo ? (
            <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white font-bold text-lg">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </div>
        <div className="flex-1 text-xl text-[#536471] select-none">What's happening?!</div>
        <button className="flex items-center gap-2 px-5 py-2 bg-xBlue hover:bg-xDarkBlue text-white font-bold rounded-full text-sm border-none cursor-pointer transition-colors duration-150">
          <FiFeather size={16} />
          <span>Post</span>
        </button>
      </div>
      <div className="min-h-[200px]">
        {loading ? (
          <div>
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 p-4 border-b border-[#eff3f4]">
                <div className="w-11 h-11 rounded-full shrink-0 bg-gradient-to-r from-[#eff3f4] via-[#e8ecef] to-[#eff3f4] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]"></div>
                <div className="flex-1 flex flex-col gap-2 pt-1">
                  <div className="w-[120px] h-3.5 rounded-sm bg-gradient-to-r from-[#eff3f4] via-[#e8ecef] to-[#eff3f4] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]"></div>
                  <div className="w-full h-3.5 rounded-sm bg-gradient-to-r from-[#eff3f4] via-[#e8ecef] to-[#eff3f4] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]"></div>
                  <div className="w-3/5 h-3.5 rounded-sm bg-gradient-to-r from-[#eff3f4] via-[#e8ecef] to-[#eff3f4] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-8 gap-4 text-[#536471]">
            <p>{error}</p>
            <button className="px-6 py-2 bg-xBlue text-white font-bold rounded-full hover:bg-xDarkBlue transition-colors" onClick={fetchPosts}>Retry</button>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-[60px] px-4 text-center">
            <h3 className="text-2xl font-bold text-[#0f1419] mb-2">No posts yet</h3>
            <p className="text-[#536471]">Be the first to post something!</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post._id} post={post} onPostUpdated={fetchPosts} onPostDeleted={handlePostDeleted} />
          ))
        )}
      </div>
      {showCreatePost && (
        <CreatePostModal onClose={() => setShowCreatePost(false)} onPostCreated={fetchPosts} />
      )}
    </div>
  );
};

export default Home;
