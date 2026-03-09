import PostCard from '../components/PostCard';
import { FiArrowLeft, FiBookmark } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { getBookmarks } from '../services/userService';
import { useNavigate } from 'react-router-dom';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const data = await getBookmarks();
      const posts = data?.bookmarkedPosts || data?.bookmarks || data?.posts || data?.data || data?.list || [];
      setBookmarks(Array.isArray(posts) ? posts : []);
    } catch {
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handlePostUpdated = () => {
    fetchBookmarks();
  };

  const handlePostDeleted = (postId) => {
    setBookmarks(prev => prev.filter(p => p._id !== postId));
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-white/85 backdrop-blur-[12px] p-4 border-b border-[#eff3f4] z-10 flex items-center gap-4">
        <button className="flex items-center justify-center p-2 rounded-full border-none bg-transparent cursor-pointer transition-colors hover:bg-black/5" onClick={() => navigate(-1)}>
          <FiArrowLeft size={20} className="text-[#0f1419]" />
        </button>
        <h1 className="flex-1 m-0 text-xl font-extrabold text-[#0f1419]">Bookmarks</h1>
        {!loading && bookmarks.length > 0 && (
          <span className="flex items-center justify-center min-w-[24px] h-[24px] px-2 bg-xBlue text-white text-[13px] font-bold rounded-full ml-2 leading-none">
            {bookmarks.length}
          </span>
        )}
      </header>
      {loading ? (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-[#536471] gap-4 text-center">
          <FiBookmark size={48} />
          <h3 className="m-0 text-xl font-extrabold text-[#0f1419]">No bookmarks yet</h3>
          <p className="m-0 text-[15px] max-w-[280px]">Save posts to your bookmarks and they will show up here</p>
        </div>
      ) : (
        <div className="flex flex-col">
          {bookmarks.map(post => <PostCard key={post._id} post={post} initialBookmarked={true} onPostUpdated={handlePostUpdated} onPostDeleted={handlePostDeleted} />)}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
