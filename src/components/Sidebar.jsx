import { FaFacebook } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiUser, FiSearch, FiLogOut, FiFeather, FiBell, FiBookmark } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { getUnreadCount } from '../services/notificationService';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = ({ onCreatePost }) => {
  const { user, signOut } = useAuth();
  const [notifCount, setNotifCount] = useState(0);
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  useEffect(() => {
    const fetchNotifCount = async () => {
      if (!user) return;
      try {
        const data = await getUnreadCount();
        const count =
          data?.data?.count ??
          data?.count ??
          data?.data?.unreadCount ??
          data?.unreadCount ??
          data?.data?.total ??
          data?.total ??
          data?.data?.result ??
          (typeof data?.data === 'number' ? data.data : null) ??
          0;
        setNotifCount(typeof count === 'number' ? count : parseInt(count) || 0);
      } catch {
        setNotifCount(0);
      }
    };
    fetchNotifCount();
    const interval = setInterval(fetchNotifCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <aside className="fixed bottom-0 w-full bg-white border-t border-[#eff3f4] z-[100] md:sticky md:top-0 md:w-[88px] xl:w-[275px] md:h-screen md:border-t-0 md:border-r md:bottom-auto shrink-0">
      <div className="flex flex-row items-center justify-around h-[60px] md:h-full md:flex-col md:p-2 md:justify-start">
        <div className="hidden md:block p-4 text-[#0f1419] xl:text-left text-center w-full">
          <FaFacebook size={32} className="text-xBlue transition-transform duration-150 hover:scale-110 inline-block cursor-pointer" onClick={() => navigate('/')} />
        </div>

        <nav className="flex-1 flex flex-row w-full justify-around items-center md:flex-col md:gap-2 md:mt-2 md:w-auto xl:w-full xl:items-start">
          <NavLink
            to="/"
            className={({ isActive }) => `flex items-center p-3 rounded-full text-[24px] md:text-[26px] xl:text-[20px] text-[#0f1419] no-underline transition-all duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue xl:p-3 xl:gap-5 xl:w-auto xl:ml-2 ${isActive ? 'font-bold [&>svg]:stroke-[2.5px] [&>svg]:fill-current' : 'font-normal [&>svg]:fill-transparent'}`}
            end
          >
            <FiHome size={28} className="xl:hidden" />
            <FiHome size={26} className="hidden xl:block" />
            <span className="hidden xl:block text-xl">Home</span>
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) => `flex items-center p-3 rounded-full text-[24px] md:text-[26px] xl:text-[20px] text-[#0f1419] no-underline transition-all duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue xl:p-3 xl:gap-5 xl:w-auto xl:ml-2 md:hidden ${isActive ? 'font-bold [&>svg]:stroke-[2.5px]' : 'font-normal'}`}
          >
            <FiSearch size={28} className="xl:hidden" />
            <span className="hidden xl:block text-xl">Explore</span>
          </NavLink>
          <NavLink
            to="/notifications"
            className={({ isActive }) => `flex items-center p-3 rounded-full text-[24px] md:text-[26px] xl:text-[20px] text-[#0f1419] no-underline transition-all duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue xl:p-3 xl:gap-5 xl:w-auto xl:ml-2 ${isActive ? 'font-bold [&>svg]:stroke-[2.5px] [&>svg]:fill-current' : 'font-normal [&>svg]:fill-transparent'}`}
          >
            <div className="relative inline-flex items-center justify-center">
              <FiBell size={28} className="xl:hidden" />
              <FiBell size={26} className="hidden xl:block" />
              {notifCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-[5px] bg-xBlue text-white text-[11px] font-bold rounded-full flex items-center justify-center border-2 border-white leading-none">
                  {notifCount > 99 ? '99+' : notifCount}
                </span>
              )}
            </div>
            <span className="hidden xl:block text-xl">Notifications</span>
          </NavLink>
          <NavLink
            to="/bookmarks"
            className={({ isActive }) => `flex items-center p-3 rounded-full text-[24px] md:text-[26px] xl:text-[20px] text-[#0f1419] no-underline transition-all duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue xl:p-3 xl:gap-5 xl:w-auto xl:ml-2 ${isActive ? 'font-bold [&>svg]:stroke-[2.5px] [&>svg]:fill-current' : 'font-normal [&>svg]:fill-transparent'}`}
          >
            <FiBookmark size={28} className="xl:hidden" />
            <FiBookmark size={26} className="hidden xl:block" />
            <span className="hidden xl:block text-xl">Bookmarks</span>
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `flex items-center p-3 rounded-full text-[24px] md:text-[26px] xl:text-[20px] text-[#0f1419] no-underline transition-all duration-150 hover:bg-[#1d9bf01a] hover:text-xBlue xl:p-3 xl:gap-5 xl:w-auto xl:ml-2 ${isActive ? 'font-bold [&>svg]:stroke-[2.5px] [&>svg]:fill-current' : 'font-normal [&>svg]:fill-transparent'}`}
          >
            <FiUser size={28} className="xl:hidden" />
            <FiUser size={26} className="hidden xl:block" />
            <span className="hidden xl:block text-xl">Profile</span>
          </NavLink>
        </nav>

        <button
          className="absolute bottom-20 right-4 w-14 h-14 bg-xBlue text-white rounded-full flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.28)] md:static md:w-12 md:h-12 md:mt-4 md:shadow-none xl:w-[90%] xl:h-[52px] xl:mx-auto hover:bg-[#1a8cd8] transition-colors"
          onClick={onCreatePost}
        >
          <FiFeather size={24} className="xl:hidden" />
          <span className="hidden xl:block text-[17px] font-bold">Post</span>
        </button>

        {user && (
          <div className="hidden md:flex items-center gap-2 p-3 mt-auto rounded-full cursor-pointer transition-colors hover:bg-[#f7f9f9] xl:w-full xl:p-3 xl:justify-between w-full">
            <div
              className="flex items-center gap-3 w-full"
              onClick={() => navigate('/profile')}
            >
              <div className="w-10 h-10 rounded-full bg-[#eff3f4] flex items-center justify-center shrink-0 overflow-hidden mx-auto xl:mx-0">
                {user.photo ? (
                  <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[#536471] font-bold text-[15px]">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                )}
              </div>
              <div className="hidden xl:flex flex-col min-w-0 flex-1">
                <span className="font-bold text-[15px] text-[#0f1419] whitespace-nowrap overflow-hidden text-ellipsis">{user.name || 'User'}</span>
                <span className="text-[15px] text-[#536471] whitespace-nowrap overflow-hidden text-ellipsis">@{user.email?.split('@')[0] || 'user'}</span>
              </div>
            </div>
            <button
              className="hidden xl:block p-2 text-[#0f1419] rounded-full bg-transparent border-none cursor-pointer transition-colors hover:bg-black/5 shrink-0"
              onClick={handleLogout}
              title="Sign out"
            >
              <FiLogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
