import toast from 'react-hot-toast';
import { toggleFollow } from '../services/followService';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { FiSearch } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { getFollowSuggestions, getAllUsers } from '../services/userService';

const RightSidebar = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();
  const [allUsers, setAllUsers] = useState([]);
  const [followed, setFollowed] = useState({});
  const [visibleCount, setVisibleCount] = useState(5);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        let users = [];
        try {
          const data = await getFollowSuggestions(10);
          console.log('[Suggestions] API response:', data);
          users = data?.users || data?.suggestions || data?.data || data?.list || [];
          if (!Array.isArray(users)) users = [];
        } catch (err) {
          console.warn('[Suggestions] Endpoint failed, falling back to getAllUsers:', err?.response?.status);
        }
        if (users.length === 0) {
          const data = await getAllUsers();
          console.log('[Suggestions] getAllUsers response:', data);
          users = data?.users || data?.data || data?.list || [];
          if (!Array.isArray(users)) users = [];
        }
        const filtered = users.filter(u => u._id !== currentUser?._id);
        setAllUsers(filtered);
      } catch (err) {
        console.error('Failed to fetch user suggestions:', err);
      } finally {
        setLoading(false);
      }
    };
    if (currentUser) fetchSuggestions();
  }, [currentUser]);

  const handleFollow = async (e, userId) => {
    e.stopPropagation();
    try {
      await toggleFollow(userId);
      setFollowed(prev => ({ ...prev, [userId]: !prev[userId] }));
      toast.success(followed[userId] ? 'Unfollowed' : 'Followed!');
    } catch (err) {
      toast.error('Failed to perform this action');
    }
  };

  const visibleUsers = allUsers.slice(0, visibleCount);
  const hasMore = visibleCount < allUsers.length;

  return (
    <aside className="sticky top-0 w-[350px] p-2 lg:p-6 flex flex-col gap-6 h-screen overflow-y-auto shrink-0 lg:flex">
      <div className="sticky top-0 bg-white py-1 z-10">
        <div className="flex items-center gap-4 bg-[#f7f9f9] px-4 py-3 rounded-full border border-transparent transition-all duration-150 focus-within:bg-white focus-within:border-xBlue">
          <FiSearch className="text-[#536471] group-focus-within:text-xBlue" />
          <input
            type="text"
            placeholder="Search"
            onClick={() => navigate('/explore')}
            readOnly
            className="bg-transparent border-none outline-none text-[#0f1419] w-full text-[15px]"
          />
        </div>
      </div>

      <div className="bg-[#f7f9f9] rounded-2xl overflow-visible">
        <div className="flex justify-between items-center p-4">
          <h2 className="text-[20px] font-extrabold text-[#0f1419]">Who to follow</h2>
        </div>

        <div className="max-h-[400px] overflow-y-auto px-4">
          {loading ? (
            <div className="flex justify-center p-4">
              <div className="w-5 h-5 border-2 border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
            </div>
          ) : visibleUsers.length > 0 ? (
            visibleUsers.map((user) => (
              <div
                key={user._id}
                className="flex items-center gap-2 py-2 cursor-pointer transition-colors duration-150 hover:bg-black/5"
                onClick={() => navigate(`/profile/${user._id}`)}
              >
                <div className="w-10 h-10 flex items-center justify-center shrink-0 rounded-full bg-[#eff3f4] overflow-hidden">
                  {user.photo ? (
                    <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-[#536471]">{user.name?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[#0f1419] whitespace-nowrap overflow-hidden text-ellipsis">{user.name}</div>
                  <div className="text-[14px] text-[#536471] whitespace-nowrap overflow-hidden text-ellipsis">@{user.email?.split('@')[0] || user.name?.replace(/\s+/g, '_').toLowerCase()}</div>
                </div>
                <button
                  className={`px-4 py-1.5 rounded-full font-bold text-sm cursor-pointer ${followed[user._id] ? 'bg-transparent border border-[#eff3f4] text-[#0f1419]' : 'bg-[#0f1419] text-white border-none'}`}
                  onClick={(e) => handleFollow(e, user._id)}
                >
                  {followed[user._id] ? 'Following' : 'Follow'}
                </button>
              </div>
            ))
          ) : (
            <div className="text-[#536471] py-4">No suggestions at the moment</div>
          )}
        </div>

        {hasMore && (
          <button
            className="w-full p-4 text-left bg-transparent border-none text-xBlue text-[15px] cursor-pointer transition-colors duration-150 hover:bg-black/5 rounded-b-2xl"
            onClick={() => setVisibleCount(c => c + 5)}
          >
            Show more
          </button>
        )}
      </div>

      <footer className="px-4 pb-8 mt-auto">
        <nav className="flex flex-wrap gap-x-3 gap-y-2">
          <span className="text-[#536471] text-xs">© Copyright. All rights reserved</span>
        </nav>
      </footer>
    </aside>
  );
};

export default RightSidebar;
