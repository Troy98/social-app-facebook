import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { FiArrowLeft, FiBell, FiCheckCircle, FiMessageCircle, FiRepeat, FiUserPlus, FiBookmark } from 'react-icons/fi';
import { AiOutlineHeart } from 'react-icons/ai';
import { useNavigate } from 'react-router-dom';
import { getNotifications, markAsRead, markAllAsRead } from '../services/notificationService';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const limit = 10;

  const fetchNotifications = async (pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);
      const data = await getNotifications({ unread: false, page: pageNum, limit });
      const items = data?.data?.notifications || data?.notifications || data?.data || data?.list || [];
      const list = Array.isArray(items) ? items : [];
      if (append) {
        setNotifications(prev => [...prev, ...list]);
      } else {
        setNotifications(list);
      }
      setHasMore(list.length >= limit);
    } catch {
      if (!append) setNotifications([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchNotifications(1);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNotifications(nextPage, true);
  };

  const handleMarkAsRead = async (notifId) => {
    try {
      await markAsRead(notifId);
      setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, read: true } : n));
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMin = Math.floor((now - date) / 60000);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US');
  };

  const getSender = (notif) => {
    const candidates = [
      notif.userCreator, notif.actionUser, notif.actionBy, notif.sender,
      notif.from, notif.actor, notif.createdBy, notif.user
    ];
    for (const c of candidates) {
      if (c && typeof c === 'object' && (c.name || c.userName || c.username || c.email)) {
        return c;
      }
    }
    return (notif.user && typeof notif.user === 'object') ? notif.user : {};
  };

  const getNotifType = (notif) => {
    return (notif.type || notif.action || notif.kind || '').toLowerCase();
  };

  const getNotifIcon = (type) => {
    if (type.includes('like')) return <AiOutlineHeart size={14} className="text-[#f91880] fill-current" />;
    if (type.includes('comment') || type.includes('reply')) return <FiMessageCircle size={14} className="text-[#1d9bf0]" />;
    if (type.includes('follow')) return <FiUserPlus size={14} className="text-[#1d9bf0]" />;
    if (type.includes('share') || type.includes('repost')) return <FiRepeat size={14} className="text-[#00ba7c]" />;
    if (type.includes('bookmark')) return <FiBookmark size={14} className="text-[#1d9bf0]" />;
    return <FiBell size={14} className="text-[#536471]" />;
  };

  const getNotifText = (notif) => {
    const type = getNotifType(notif);
    const sender = getSender(notif);
    let name = sender.name || sender.userName || sender.username || sender.firstName || '';
    if (!name && sender.email) name = sender.email.split('@')[0];
    
    if (type.includes('like')) return { name, action: 'liked your post' };
    if (type.includes('comment')) return { name, action: 'commented on your post' };
    if (type.includes('reply')) return { name, action: 'replied to your comment' };
    if (type.includes('follow')) return { name, action: 'started following you' };
    if (type.includes('share') || type.includes('repost')) return { name, action: 'shared your post' };
    if (type.includes('bookmark')) return { name, action: 'bookmarked your post' };
    if (type.includes('mention')) return { name, action: 'mentioned you' };
    return { name: name || 'Someone', action: notif.message || 'interacted with your content' };
  };

  const handleNotifClick = (notif) => {
    if (!notif.read) handleMarkAsRead(notif._id);
    const type = getNotifType(notif);
    const sender = getSender(notif);
    const postId = notif.post?._id || notif.post || notif.postId || notif.relatedPost || notif.targetPost || notif.content?._id || notif.resource;
    const senderId = sender._id || sender.id;
    if (type.includes('follow') && senderId) {
      navigate(`/profile/${senderId}`);
    } else if (postId) {
      navigate(`/post/${postId}`);
    } else if (senderId) {
      navigate(`/profile/${senderId}`);
    } else {
      toast('Could not find the related post');
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-white/85 backdrop-blur-[12px] p-4 border-b border-[#eff3f4] z-10 flex items-center gap-4">
        <button className="flex items-center justify-center p-2 rounded-full border-none bg-transparent cursor-pointer transition-colors duration-150 hover:bg-black/5" onClick={() => navigate(-1)}>
          <FiArrowLeft size={20} className="text-[#0f1419]" />
        </button>
        <h1 className="flex-1 m-0 text-xl font-extrabold text-[#0f1419]">Notifications</h1>
        {!loading && unreadCount > 0 && (
          <span className="flex items-center justify-center min-w-[24px] h-[24px] px-2 bg-xBlue text-white text-[13px] font-bold rounded-full ml-2 leading-none">
            {unreadCount}
          </span>
        )}
        {!loading && unreadCount > 0 && (
          <button 
            className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 bg-transparent border border-[#eff3f4] rounded-full text-xBlue text-sm font-semibold cursor-pointer transition-all duration-150 whitespace-nowrap hover:bg-xBlue/10 hover:border-xBlue disabled:opacity-50 disabled:cursor-not-allowed" 
            onClick={handleMarkAllAsRead} 
            disabled={markingAll} 
            title="Mark all as read"
          >
            <FiCheckCircle size={16} />
            <span>{markingAll ? 'Marking...' : 'Mark all read'}</span>
          </button>
        )}
      </header>
      {loading ? (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#eff3f4] border-t-xBlue rounded-full animate-spin"></div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-[80px] px-4 text-[#536471] gap-4 text-center">
          <FiBell size={48} />
          <h3 className="m-0 text-xl font-extrabold text-[#0f1419]">No notifications</h3>
          <p className="m-0 text-[15px] max-w-[280px]">Your notifications will appear here when someone interacts with your posts</p>
        </div>
      ) : (
        <div className="flex flex-col p-4">
          {notifications.map((notif, i) => {
            const sender = getSender(notif);
            const senderPhoto = sender.photo || sender.profilePhoto || sender.avatar || sender.image;
            let senderName = sender.name || sender.userName || sender.username || '';
            if (!senderName && sender.email) senderName = sender.email.split('@')[0];
            const type = getNotifType(notif);
            const { name, action } = getNotifText(notif);
            const displaySenderName = name || senderName || 'Someone';
            const postSnippet = notif.post?.body || notif.post?.content || null;

            return (
              <div 
                key={notif._id || i} 
                className={`flex items-start gap-3 p-4 border rounded-xl transition-all duration-200 cursor-pointer relative mb-3 ${!notif.read ? 'bg-[#f4f8fb] border-[#e1e8ed]' : 'bg-[#f8f9fa] border-[#eff3f4] hover:bg-[#f0f3f5]'}`} 
                onClick={() => handleNotifClick(notif)}
              >
                <div className="relative shrink-0 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 border border-[#eff3f4]">
                    {senderPhoto ? (
                      <img src={senderPhoto} alt={displaySenderName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center text-white font-bold text-lg">
                        {(displaySenderName === 'Someone' ? '?' : displaySenderName.charAt(0).toUpperCase())}
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-[24px] h-[24px] rounded-full bg-white flex items-center justify-center border-[2.5px] border-white shadow-sm">
                    {getNotifIcon(type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0 flex flex-col pt-0.5">
                  <div className="flex justify-between items-start gap-2">
                    <div className="text-[15px] text-[#536471] m-0 mb-1 leading-snug">
                      <strong className="text-[#0f1419] font-bold">{displaySenderName}</strong>{' '}
                      {action}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[13px] text-[#536471] font-medium">{formatDate(notif.createdAt)}</span>
                      {!notif.read && <div className="w-1.5 h-1.5 rounded-full bg-xBlue shrink-0" />}
                    </div>
                  </div>

                  {postSnippet && (
                    <p className="text-[14px] text-[#536471] m-0 my-1 line-clamp-2 leading-relaxed">
                      {postSnippet}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    {notif.read ? (
                      <div className="inline-flex items-center gap-1.5 text-[#00ba7c] text-[13px] font-bold px-1 select-none">
                        {type.includes('like') && <AiOutlineHeart size={14} className="text-[#f91880]" />}
                        <FiCheckCircle size={14} />
                        Read
                      </div>
                    ) : (
                      <button 
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#eff3f4] text-[#1d9bf0] text-[13px] font-bold rounded shadow-sm hover:bg-[#f8f9fa] transition-colors cursor-pointer select-none"
                        onClick={() => handleMarkAsRead(notif._id)}
                      >
                        <FiCheckCircle size={14} />
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {hasMore && (
            <div className="flex justify-center pt-2 pb-6">
              <button 
                className="px-6 py-2 bg-transparent border border-[#eff3f4] rounded-full text-xBlue text-[15px] font-semibold cursor-pointer transition-all duration-150 hover:bg-xBlue/10 hover:border-xBlue disabled:opacity-50 disabled:cursor-not-allowed" 
                onClick={handleLoadMore} 
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
