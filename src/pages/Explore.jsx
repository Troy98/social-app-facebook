import PostCard from '../components/PostCard';
import { FiSearch } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllPosts } from '../services/postService';

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await getAllPosts(100);
        setPosts(data.posts || data.data || data.list || (Array.isArray(data) ? data : []));
      } catch (err) {
        console.error('Failed to fetch posts:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const filteredPosts = posts.filter(post =>
    post.body?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-white/85 backdrop-blur-[12px] z-[100] px-4 py-3 border-b border-[#eff3f4]">
        <div className="flex items-center w-full gap-[15px]">
          <div className="flex-1 flex items-center gap-3 bg-[#f7f9f9] px-4 py-2 rounded-full border border-transparent transition-all duration-150 focus-within:bg-white focus-within:border-xBlue">
            <FiSearch className="text-[#536471] group-focus-within:text-xBlue shrink-0" size={18} />
            <input
              type="text"
              placeholder="Search X"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-[#0f1419] w-full text-[15px] placeholder:text-[#536471]"
            />
          </div>
        </div>
      </header>
      <div className="mt-2.5">
        {loading ? (
          <div className="p-5 flex justify-center">
            <div className="w-7 h-7 border-[3px] border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
          </div>
        ) : filteredPosts.length > 0 ? (
          filteredPosts.map(post => <PostCard key={post._id} post={post} />)
        ) : (
          <div className="p-10 text-center">
            <h3 className="text-xl font-extrabold text-[#0f1419] mb-2">No results for "{searchQuery}"</h3>
            <p className="text-[#536471]">Try searching for something else</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
