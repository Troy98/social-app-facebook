import { AiOutlineHeart, AiFillHeart } from 'react-icons/ai';
import { useState, useEffect } from 'react';
import { toggleLike } from '../services/likeService';
import { BsBookmarkFill } from 'react-icons/bs';
import toast from 'react-hot-toast';
import { FiMoreHorizontal, FiEdit2, FiTrash2, FiMessageCircle, FiShare2, FiRepeat, FiBookmark } from 'react-icons/fi';
import { deletePost, updatePost, toggleBookmark, sharePost } from '../services/postService';
import MentionText from './MentionText';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { getAllUsers } from '../services/userService';

let _cachedUsers = [];

const PostCard = ({ post, onPostUpdated, onPostDeleted, initialBookmarked }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [editBody, setEditBody] = useState(post.body || '');
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [likes, setLikes] = useState(post.likes || []);
  const [allUsers, setAllUsers] = useState([]);
  const [likeLoading, setLikeLoading] = useState(false);
  const isLiked = likes.includes(user?._id);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked || false);

  useEffect(() => {
    if (_cachedUsers.length > 0) {
      setAllUsers(_cachedUsers);
      return;
    }
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();
        const users = data?.users || data?.list || data?.data || [];
        const arr = Array.isArray(users) ? users : [];
        _cachedUsers = arr;
        setAllUsers(arr);
      } catch (e) {
        console.warn('Could not fetch users for mentions:', e.message);
      }
    };
    fetchUsers();
  }, []);

  const isOwner = user?._id === post.user?._id;
  const sharesCount = post.shares || 0;
  const commentsCount = post.comments?.length || 0;

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US');
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setIsDeleting(true);
    try {
      await deletePost(post._id);
      toast.success('Post deleted');
      if (onPostDeleted) onPostDeleted(post._id);
    } catch {
      toast.error('Failed to delete post');
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  const handleUpdate = async () => {
    if (!editBody.trim()) {
      toast.error('Post cannot be empty');
      return;
    }
    setIsUpdating(true);
    try {
      await updatePost(post._id, { body: editBody.trim() });
      toast.success('Post updated');
      setIsEditing(false);
      if (onPostUpdated) onPostUpdated();
    } catch {
      toast.error('Failed to update post');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (likeLoading) return;
    setLikeLoading(true);
    const wasLiked = isLiked;
    setLikes(prev => wasLiked ? prev.filter(id => id !== user._id) : [...prev, user._id]);
    try {
      await toggleLike(post._id);
    } catch (err) {
      setLikes(prev => wasLiked ? [...prev, user._id] : prev.filter(id => id !== user._id));
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      const status = err?.response?.status;
      console.error('[Like Error]', status, err?.response?.data);
      toast.error(apiMsg || `Error ${status || ''} - failed to like`);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleRepost = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const result = await sharePost(post._id);
      console.log('[Share] Response:', result);
      toast.success('Post shared!');
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error('[Share Error]', err?.response?.status, err?.response?.data);
      toast.error(err?.response?.data?.message || 'Failed to share post');
    }
  };

  const handleCopyLink = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Post link copied');
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Post link copied');
    }
  };

  return (
    <article className="border-b border-[#eff3f4] transition-colors duration-150 hover:bg-black/2 cursor-pointer">
      <div className="flex gap-4 p-4 md:p-3">
        <div 
          className="w-11 h-11 md:w-[38px] md:h-[38px] rounded-full shrink-0 cursor-pointer overflow-hidden transition-opacity duration-150 hover:opacity-85 flex items-center justify-center bg-gradient-to-br from-xBlue to-[#1a6fb5]"
          onClick={() => navigate(`/profile/${post.user?._id}`)}
        >
          {post.user?.photo ? (
            <img src={post.user.photo} alt={post.user.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white font-bold text-lg md:text-[15px]">{post.user?.name?.charAt(0)?.toUpperCase() || '?'}</span>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <Link to={`/profile/${post.user?._id}`} className="font-bold text-[#0f1419] truncate hover:underline">
                {post.user?.name || 'User'}
              </Link>
              <span className="text-sm text-[#536471] whitespace-nowrap before:content-['·'] before:mr-1">
                {formatDate(post.createdAt)}
              </span>
            </div>
            
            {isOwner && (
              <div className="relative">
                <button 
                  className="w-[34px] h-[34px] flex items-center justify-center rounded-full text-[#536471] transition-colors duration-150 hover:bg-xBlue/10 hover:text-xBlue outline-none"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowMenu(!showMenu); }}
                >
                  <FiMoreHorizontal size={18} />
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-50" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowMenu(false); }} />
                    <div className="absolute top-0 right-0 bg-white rounded-lg shadow-[0_2px_20px_rgba(0,0,0,0.15)] min-w-[160px] overflow-hidden z-[51] animate-in fade-in zoom-in-95 duration-150">
                      <button 
                        className="w-full flex items-center gap-4 px-4 py-3 text-[15px] text-[#0f1419] hover:bg-[#f7f9f9] transition-colors outline-none"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsEditing(true); setShowMenu(false); }}
                      >
                        <FiEdit2 size={16} /><span>Edit</span>
                      </button>
                      <button 
                        className="w-full flex items-center gap-4 px-4 py-3 text-[15px] text-[#f4212e] hover:bg-[#f4212e]/5 transition-colors outline-none disabled:opacity-50"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(); }} 
                        disabled={isDeleting}
                      >
                        <FiTrash2 size={16} /><span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-2" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
              <textarea 
                className="w-full p-4 border-2 border-xBlue rounded-lg text-[15px] resize-y outline-none text-[#0f1419] bg-white min-h-[60px]"
                value={editBody} 
                onChange={(e) => setEditBody(e.target.value)} 
                rows={3} 
                autoFocus 
              />
              <div className="flex gap-2 mt-2">
                <button 
                  className="px-4 py-1.5 text-sm font-bold bg-xBlue text-white rounded-full hover:bg-xDarkBlue disabled:opacity-50 transition-colors"
                  onClick={handleUpdate} 
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Saving...' : 'Save'}
                </button>
                <button 
                  className="px-4 py-1.5 text-sm font-bold bg-transparent text-[#0f1419] border border-[#eff3f4] rounded-full hover:bg-[#f7f9f9] transition-colors"
                  onClick={() => { setIsEditing(false); setEditBody(post.body || ''); }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <Link to={`/post/${post._id}`} className="text-inherit block">
              <p className="text-[15px] leading-[1.6] text-[#0f1419] break-words whitespace-pre-wrap">
                <MentionText text={post.body} users={allUsers} />
              </p>
            </Link>
          )}

          {post.image && !isEditing && (
            <Link to={`/post/${post._id}`} className="block mt-4 rounded-2xl overflow-hidden border border-[#eff3f4]">
              <div className="max-h-[500px]">
                <img src={post.image} alt="Post" loading="lazy" className="w-full max-h-[500px] object-cover block" />
              </div>
            </Link>
          )}

          <div className="flex items-center gap-1 mt-4 pt-2 border-t border-[#eff3f4]">
            <button 
              className={`flex-1 flex items-center justify-center gap-1.5 p-1.5 md:p-[7px] rounded-full text-sm outline-none transition-colors duration-150 
                ${isLiked ? 'text-[#f91880] hover:bg-[#f91880]/10' : 'text-[#536471] hover:text-[#f91880] hover:bg-[#f91880]/10'}`}
              onClick={handleLike} 
              disabled={likeLoading} 
              title="Like"
            >
              {isLiked ? <AiFillHeart size={19} /> : <AiOutlineHeart size={19} />}
              <span className="hidden md:inline">{likes.length > 0 ? likes.length : 'Like'}</span>
            </button>
            <Link 
              to={`/post/${post._id}`} 
              className="flex-1 flex items-center justify-center gap-1.5 p-1.5 md:p-[7px] rounded-full text-[#536471] text-sm hover:text-xBlue hover:bg-xBlue/10 transition-colors duration-150" 
              title="Comment"
            >
              <FiMessageCircle size={18} />
              <span className="hidden md:inline">{commentsCount > 0 ? commentsCount : 'Comment'}</span>
            </Link>
            <button 
              className="flex-1 flex items-center justify-center gap-1.5 p-1.5 md:p-[7px] rounded-full text-[#536471] text-sm outline-none hover:text-[#00ba7c] hover:bg-[#00ba7c]/10 transition-colors duration-150"
              onClick={handleRepost} 
              title="Share"
            >
              <FiRepeat size={18} />
              <span className="hidden md:inline">{sharesCount > 0 ? sharesCount : 'Share'}</span>
            </button>
            <button 
              className="px-2.5 py-1.5 md:p-[7px] flex items-center justify-center rounded-full text-[#536471] outline-none hover:text-xBlue hover:bg-xBlue/10 transition-colors duration-150"
              onClick={handleCopyLink} 
              title="Copy link"
            >
              <FiShare2 size={17} />
            </button>
            <button
              className={`px-2.5 py-1.5 md:p-[7px] flex items-center justify-center rounded-full outline-none transition-colors duration-150 
                ${isBookmarked ? 'text-xBlue' : 'text-[#536471] hover:text-xBlue hover:bg-xBlue/10'}`}
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (bookmarkLoading) return;
                setBookmarkLoading(true);
                try {
                  await toggleBookmark(post._id);
                  setIsBookmarked(prev => !prev);
                  toast.success(isBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks');
                  if (onPostUpdated) onPostUpdated();
                } catch {
                  toast.error('Failed to bookmark');
                } finally {
                  setBookmarkLoading(false);
                }
              }}
              disabled={bookmarkLoading}
              title="Bookmark"
            >
              {isBookmarked ? <BsBookmarkFill size={17} /> : <FiBookmark size={17} />}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
