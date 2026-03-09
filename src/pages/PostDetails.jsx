import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import MentionText from '../components/MentionText';
import { useState, useEffect, useCallback, useRef } from 'react';
import { FiArrowLeft, FiSend, FiMoreHorizontal, FiEdit2, FiTrash2, FiCornerDownRight, FiImage, FiX } from 'react-icons/fi';
import { createComment, updateComment, deleteComment, getPostComments, createReply, getCommentReplies } from '../services/commentService';
import MentionInput from '../components/MentionInput';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getAllUsers } from '../services/userService';
import { getSinglePost } from '../services/postService';

const PostDetails = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState([]);
  const { id } = useParams();
  const [commentText, setCommentText] = useState('');
  const [post, setPost] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentMenuId, setCommentMenuId] = useState(null);
  const [sendingComment, setSendingComment] = useState(false);
  const [editCommentText, setEditCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replies, setReplies] = useState({});
  const [loadingReplies, setLoadingReplies] = useState({});
  const [expandedReplies, setExpandedReplies] = useState({});
  const [commentImage, setCommentImage] = useState(null);
  const [commentImagePreview, setCommentImagePreview] = useState(null);
  const commentFileRef = useRef(null);
  const [replyImage, setReplyImage] = useState(null);
  const [replyImagePreview, setReplyImagePreview] = useState(null);
  const replyFileRef = useRef(null);

  const fetchPost = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSinglePost(id);
      console.log('[PostDetails] raw data:', data);
      const postObj = data?.post || data?.data?.post || data;
      console.log('[PostDetails] post object:', postObj);
      let comments = postObj?.comments;
      if (!Array.isArray(comments)) {
        try {
          const commentsData = await getPostComments(id);
          console.log('[PostDetails] comments from separate endpoint:', commentsData);
          comments = commentsData?.comments || commentsData?.data?.comments || (Array.isArray(commentsData) ? commentsData : []);
        } catch (e) {
          console.warn('[PostDetails] Could not fetch comments separately:', e.message);
          comments = [];
        }
      }
      console.log('[PostDetails] final comments:', comments);
      setPost({ ...postObj, comments });
    } catch (err) {
      toast.error('Failed to load post');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();
        console.log('[PostDetails] getAllUsers response:', data);
        const users = data?.users || data?.list || data?.data || [];
        setAllUsers(Array.isArray(users) ? users : []);
      } catch (e) {
        console.warn('Could not fetch users for mentions:', e.message);
      }
    };
    fetchUsers();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatShortDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US');
  };

  const handleCommentImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image must be less than 4MB');
      return;
    }
    setCommentImage(file);
    setCommentImagePreview(URL.createObjectURL(file));
  };

  const removeCommentImage = () => {
    setCommentImage(null);
    if (commentImagePreview) URL.revokeObjectURL(commentImagePreview);
    setCommentImagePreview(null);
    if (commentFileRef.current) commentFileRef.current.value = '';
  };

  const handleReplyImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image must be less than 4MB');
      return;
    }
    setReplyImage(file);
    setReplyImagePreview(URL.createObjectURL(file));
  };

  const removeReplyImage = () => {
    setReplyImage(null);
    if (replyImagePreview) URL.revokeObjectURL(replyImagePreview);
    setReplyImagePreview(null);
    if (replyFileRef.current) replyFileRef.current.value = '';
  };

  const handleCreateComment = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!commentText.trim() && !commentImage) return;
    setSendingComment(true);
    const text = commentText.trim();
    setCommentText('');
    const imgFile = commentImage;
    removeCommentImage();
    try {
      const payload = { content: text };
      if (imgFile) payload.image = imgFile;
      const result = await createComment(id, payload);
      console.log('[Comment Created]', result);
      toast.success('Comment added');
      const newComment = result?.comment || result?.data?.comment || {
        _id: Date.now().toString(),
        content: text,
        commentCreator: { _id: user?._id, name: user?.name, photo: user?.photo },
        createdAt: new Date().toISOString()
      };
      setPost(prev => ({ ...prev, comments: [...(prev?.comments || []), newComment] }));
      setTimeout(() => fetchPost(), 800);
    } catch (err) {
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      const status = err?.response?.status;
      console.error('[Comment Create]', status, err?.response?.data);
      toast.error(apiMsg || `Error ${status || ''} - failed to add comment`);
      setCommentText(text);
    } finally {
      setSendingComment(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editCommentText.trim()) return;
    try {
      await updateComment(id, commentId, { content: editCommentText.trim() });
      toast.success('Comment updated');
      setEditingCommentId(null);
      fetchPost();
    } catch (err) {
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      const status = err?.response?.status;
      console.error('[Comment Update]', status, err?.response?.data);
      toast.error(apiMsg || `Error ${status || ''} - failed to update comment`);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    try {
      await deleteComment(id, commentId);
      toast.success('Comment deleted');
      fetchPost();
    } catch (err) {
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      const status = err?.response?.status;
      console.error('[Comment Delete]', status, err?.response?.data);
      toast.error(apiMsg || `Error ${status || ''} - failed to delete comment`);
    }
  };

  const handleReply = async (commentId) => {
    if (!replyText.trim() && !replyImage) return;
    setSendingReply(true);
    const text = replyText.trim();
    setReplyText('');
    const imgFile = replyImage;
    removeReplyImage();
    try {
      const payload = { content: text };
      if (imgFile) payload.image = imgFile;
      const result = await createReply(id, commentId, payload);
      console.log('[Reply Created]', result);
      toast.success('Reply added');
      const newReply = result?.reply || result?.comment || result?.data?.reply || result?.data?.comment || {
        _id: Date.now().toString(),
        content: text,
        commentCreator: { _id: user?._id, name: user?.name, photo: user?.photo },
        createdAt: new Date().toISOString()
      };
      setReplies(prev => ({
        ...prev,
        [commentId]: [...(prev[commentId] || []), newReply]
      }));
      setExpandedReplies(prev => ({ ...prev, [commentId]: true }));
      setReplyingTo(null);
      setTimeout(() => fetchReplies(commentId), 800);
    } catch (err) {
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      const status = err?.response?.status;
      console.error('[Reply Create]', status, err?.response?.data);
      toast.error(apiMsg || `Error ${status || ''} - failed to add reply`);
      setReplyText(text);
    } finally {
      setSendingReply(false);
    }
  };

  const fetchReplies = async (commentId) => {
    setLoadingReplies(prev => ({ ...prev, [commentId]: true }));
    try {
      const data = await getCommentReplies(id, commentId);
      console.log('[Replies]', commentId, data);
      const replyList = data?.replies || data?.comments || data?.data?.replies || data?.data?.comments || data?.data || data?.list || [];
      setReplies(prev => ({
        ...prev,
        [commentId]: Array.isArray(replyList) ? replyList : []
      }));
    } catch (err) {
      console.error('[Replies Error]', err?.response?.status, err?.response?.data);
    } finally {
      setLoadingReplies(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const toggleReplies = (commentId) => {
    const isExpanded = expandedReplies[commentId];
    setExpandedReplies(prev => ({ ...prev, [commentId]: !isExpanded }));
    if (!isExpanded && !replies[commentId]) {
      fetchReplies(commentId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <header className="flex items-center p-4 border-b border-[#eff3f4] sticky top-0 bg-white/85 backdrop-blur-[12px] z-10 gap-4">
          <button className="flex items-center justify-center w-9 h-9 rounded-full bg-transparent border-none text-[#0f1419] cursor-pointer transition-colors duration-150 hover:bg-[#0f1419]/10" onClick={() => navigate(-1)}><FiArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-[#0f1419] m-0">Post</h1>
        </header>
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="w-10 h-10 border-[3px] border-[#eff3f4] border-t-[var(--primary-color)] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen">
        <header className="flex items-center p-4 border-b border-[#eff3f4] sticky top-0 bg-white/85 backdrop-blur-[12px] z-10 gap-4">
          <button className="flex items-center justify-center w-9 h-9 rounded-full bg-transparent border-none text-[#0f1419] cursor-pointer transition-colors duration-150 hover:bg-[#0f1419]/10" onClick={() => navigate(-1)}><FiArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-[#0f1419] m-0">Post</h1>
        </header>
        <div className="flex flex-col items-center justify-center py-20 px-4 text-[#536471] text-center">
          <h3 className="text-xl font-bold text-[#0f1419] m-0 mb-2">Post not found</h3>
          <p className="m-0 text-[15px]">This post may have been deleted</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center p-4 border-b border-[#eff3f4] sticky top-0 bg-white/85 backdrop-blur-[12px] z-10 gap-4">
        <button className="flex items-center justify-center w-9 h-9 rounded-full bg-transparent border-none text-[#0f1419] cursor-pointer transition-colors duration-150 hover:bg-[#0f1419]/10" onClick={() => navigate(-1)}><FiArrowLeft size={20} /></button>
        <h1 className="text-xl font-bold text-[#0f1419] m-0">Post</h1>
      </header>
      <div className="p-4 border-b border-[#eff3f4]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/profile/${post.user?._id}`)}>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 overflow-hidden">
              {post.user?.photo ? (
                <img src={post.user.photo} alt={post.user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold text-xl">{post.user?.name?.charAt(0)?.toUpperCase() || '?'}</span>
              )}
            </div>
            <div>
              <div className="font-bold text-[15px]">{post.user?.name || 'User'}</div>
            </div>
          </div>
        </div>
        <div className="mb-4">
          <p className="text-[17px] leading-[1.7] whitespace-pre-wrap break-words"><MentionText text={post.body} users={allUsers} /></p>
        </div>
        {post.image && (
          <div className="mb-4 rounded-2xl overflow-hidden border border-[#eff3f4]">
            <img src={post.image} alt="Post" className="w-full max-h-[600px] object-cover block" />
          </div>
        )}
        <div className="text-[15px] text-[#536471] pb-4 border-b border-[#eff3f4]">{formatDate(post.createdAt)}</div>
        <div className="py-4 border-b border-[#eff3f4] text-[15px] text-[#536471]">
          <span>
            <strong className="text-[#0f1419]">{post.comments?.length || 0}</strong> {(post.comments?.length || 0) === 1 ? 'comment' : 'comments'}
          </span>
        </div>
      </div>
      <form className="flex items-start gap-4 p-4 border-b border-[#eff3f4]" onSubmit={handleCreateComment}>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 overflow-hidden">
          {user?.photo ? (
            <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white font-bold text-sm">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <MentionInput className="flex-1 bg-transparent border-none outline-none text-[#0f1419] text-[15px] placeholder:text-[#536471] py-2" placeholder="Add a comment..." value={commentText} onChange={setCommentText} onSubmit={handleCreateComment} />
            <button type="button" className="w-9 h-9 flex items-center justify-center rounded-full text-xBlue bg-transparent border-none cursor-pointer transition-colors duration-150 shrink-0 hover:bg-[#1d9bf01a]" onClick={() => commentFileRef.current?.click()} title="Add image">
              <FiImage size={18} />
            </button>
            <input ref={commentFileRef} type="file" accept="image/*" onChange={handleCommentImageSelect} hidden />
            <button type="submit" className="w-9 h-9 flex items-center justify-center rounded-full text-xBlue bg-transparent border-none cursor-pointer transition-colors duration-150 hover:bg-[#1d9bf01a] disabled:opacity-40 disabled:cursor-not-allowed" disabled={(!commentText.trim() && !commentImage) || sendingComment}>
              <FiSend size={18} />
            </button>
          </div>
          {commentImagePreview && (
            <div className="relative inline-block mt-2 max-w-[200px] rounded-xl overflow-hidden border border-[#eff3f4]">
              <img src={commentImagePreview} alt="Preview" className="w-full max-h-[150px] object-cover block" />
              <button type="button" className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-black/70 text-white border-none cursor-pointer transition-colors duration-150 hover:bg-black/90" onClick={removeCommentImage}><FiX size={16} /></button>
            </div>
          )}
        </div>
      </form>
      <div className="min-h-[200px]">
        {post.comments && post.comments.length > 0 ? (
          post.comments.map(comment => {
            const commentReplies = replies[comment._id] || [];
            const isExpanded = expandedReplies[comment._id];
            const isLoadingReplies = loadingReplies[comment._id];
            const replyCount = comment.replies?.length || comment.repliesCount || 0;

            return (
              <div key={comment._id} className="border-b border-[#eff3f4]">
                <div className="flex gap-4 p-4 transition-colors duration-150 hover:bg-black/5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 cursor-pointer overflow-hidden" onClick={() => navigate(`/profile/${comment.commentCreator?._id}`)}>
                    {comment.commentCreator?.photo ? (
                      <img src={comment.commentCreator.photo} alt={comment.commentCreator.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-semibold text-sm">{comment.commentCreator?.name?.charAt(0)?.toUpperCase() || '?'}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link to={`/profile/${comment.commentCreator?._id}`} className="font-bold text-[#0f1419] no-underline text-[15px] hover:underline">
                        {comment.commentCreator?.name || 'User'}
                      </Link>
                      <span className="text-sm text-[#536471]">{formatShortDate(comment.createdAt)}</span>
                      {user?._id === comment.commentCreator?._id && (
                        <div className="relative ml-auto">
                          <button className="w-7 h-7 flex items-center justify-center rounded-full text-[#536471] bg-transparent border-none cursor-pointer transition-colors duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue" onClick={() => setCommentMenuId(commentMenuId === comment._id ? null : comment._id)}>
                            <FiMoreHorizontal size={16} />
                          </button>
                          {commentMenuId === comment._id && (
                            <>
                              <div className="fixed inset-0 z-50" onClick={() => setCommentMenuId(null)} />
                              <div className="absolute top-0 right-0 bg-white rounded-xl shadow-[0_2px_20px_rgba(0,0,0,0.15)] min-w-[140px] overflow-hidden z-[51] animate-in fade-in duration-150">
                                <button className="w-full flex items-center gap-3 py-3 px-4 font-bold text-[15px] bg-transparent border-none cursor-pointer transition-colors duration-150 text-[#0f1419] hover:bg-[#f7f9f9]" onClick={() => { setEditingCommentId(comment._id); setEditCommentText(comment.content || comment.body || ''); setCommentMenuId(null); }}>
                                  <FiEdit2 size={14} /><span>Edit</span>
                                </button>
                                <button className="w-full flex items-center gap-3 py-3 px-4 font-bold text-[15px] bg-transparent border-none cursor-pointer transition-colors duration-150 text-[#f4212e] hover:bg-[#f4212e]/10" onClick={() => { handleDeleteComment(comment._id); setCommentMenuId(null); }}>
                                  <FiTrash2 size={14} /><span>Delete</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    {editingCommentId === comment._id ? (
                      <div className="mt-2">
                        <input type="text" className="w-full px-3 py-2 border-2 border-xBlue rounded-xl text-sm font-inherit outline-none text-[#0f1419] bg-white" value={editCommentText} onChange={(e) => setEditCommentText(e.target.value)} autoFocus />
                        <div className="flex gap-2 mt-2">
                          <button className="px-4 py-1.5 bg-xBlue hover:bg-xDarkBlue text-white font-bold rounded-full text-[13px] border-none cursor-pointer transition-colors duration-150" onClick={() => handleUpdateComment(comment._id)}>Save</button>
                          <button className="px-4 py-1.5 bg-transparent border border-[#eff3f4] text-[#0f1419] font-bold rounded-full text-[13px] cursor-pointer transition-colors duration-150 hover:bg-black/5" onClick={() => setEditingCommentId(null)}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-0.5 text-[15px] leading-[1.5] break-words">
                          <MentionText text={comment.content || comment.body} users={allUsers} />
                        </p>
                        {comment.image && (
                          <div className="mt-2 rounded-xl overflow-hidden border border-[#eff3f4] max-w-[300px]">
                            <img src={comment.image} alt="Comment" loading="lazy" className="w-full max-h-[250px] object-cover block" />
                          </div>
                        )}
                      </>
                    )}
                    <div className="flex items-center gap-4 mt-1.5">
                      <button
                        className="flex items-center gap-1 bg-transparent border-none text-[#536471] text-sm cursor-pointer py-1 px-2 rounded-full transition-colors duration-150 hover:text-xBlue hover:bg-[#1d9bf01a]"
                        onClick={() => {
                          if (replyingTo === comment._id) {
                            setReplyingTo(null);
                            setReplyText('');
                          } else {
                            setReplyingTo(comment._id);
                            setReplyText(`@${comment.commentCreator?.name || ''} `);
                          }
                        }}
                      >
                        <FiCornerDownRight size={14} />
                        <span>Reply</span>
                      </button>
                      {replyCount > 0 && (
                        <button
                          className="flex items-center gap-1 bg-transparent border-none text-xBlue font-semibold text-sm cursor-pointer py-1 px-2 rounded-full transition-colors duration-150 hover:bg-[#1d9bf01a]"
                          onClick={() => toggleReplies(comment._id)}
                        >
                          {isExpanded ? 'Hide replies' : `View ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {replyingTo === comment._id && (
                  <div className="flex items-center gap-2 py-2 pr-4 pl-[60px] border-t border-[#eff3f4] bg-black/[0.01]">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 overflow-hidden">
                      {user?.photo ? (
                        <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-bold text-[11px]">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                      )}
                    </div>
                    <MentionInput
                      className="flex-1 bg-transparent border-none outline-none text-sm text-[#0f1419] py-1.5 placeholder:text-[#536471]"
                      placeholder={`Reply to ${comment.commentCreator?.name || 'user'}...`}
                      value={replyText}
                      onChange={setReplyText}
                      onSubmit={() => handleReply(comment._id)}
                    />
                    <button
                      className="w-7 h-7 flex items-center justify-center rounded-full text-xBlue bg-transparent border-none cursor-pointer transition-colors duration-150 hover:bg-[#1d9bf01a] disabled:opacity-40 disabled:cursor-not-allowed"
                      onClick={() => handleReply(comment._id)}
                      disabled={!replyText.trim() || sendingReply}
                    >
                      <FiSend size={16} />
                    </button>
                  </div>
                )}

                {isExpanded && (
                  <div className="pl-[60px] border-t border-[#eff3f4] bg-black/[0.01]">
                    {isLoadingReplies ? (
                      <div className="flex justify-center p-4">
                        <div className="w-5 h-5 border-2 border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
                      </div>
                    ) : commentReplies.length > 0 ? (
                      commentReplies.map(reply => (
                        <div key={reply._id} className="flex gap-2 py-2 px-4 border-b border-[#eff3f4] last:border-b-0">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 cursor-pointer overflow-hidden" onClick={() => navigate(`/profile/${reply.commentCreator?._id || reply.user?._id}`)}>
                            {(reply.commentCreator?.photo || reply.user?.photo) ? (
                              <img src={reply.commentCreator?.photo || reply.user?.photo} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-white font-bold text-[11px]">{(reply.commentCreator?.name || reply.user?.name || '?').charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link to={`/profile/${reply.commentCreator?._id || reply.user?._id}`} className="font-bold text-[#0f1419] no-underline text-[15px] hover:underline">
                                {reply.commentCreator?.name || reply.user?.name || 'User'}
                              </Link>
                              <span className="text-sm text-[#536471]">{formatShortDate(reply.createdAt)}</span>
                            </div>
                            <p className="mt-0.5 text-[15px] leading-[1.5] break-words">
                              <MentionText text={reply.content || reply.body} users={allUsers} />
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-[#536471] text-sm text-center">No replies yet</div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center p-8 text-[#536471]">
            <p>No comments yet. Be the first to comment!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetails;
