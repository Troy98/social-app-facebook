import CreatePostModal from './CreatePostModal';
import { useState, createContext, useContext } from 'react';
import RightSidebar from './RightSidebar';
import Sidebar from './Sidebar';

export const LayoutRefreshContext = createContext(null);
export const useLayoutRefresh = () => useContext(LayoutRefreshContext);

const Layout = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const triggerRefresh = () => setRefreshKey(k => k + 1);

  return (
    <LayoutRefreshContext.Provider value={refreshKey}>
      <div className="block md:flex md:justify-center min-h-screen max-w-[1300px] mx-auto relative xl:max-w-[1300px] lg:max-w-[1000px] gap-0 lg:gap-5">
        <Sidebar onCreatePost={() => setShowCreatePost(true)} />
        <main className="w-full min-h-screen pb-[60px] md:pb-0 md:flex-1 md:max-w-[600px] border-none md:border-x md:border-[#eff3f4]">
          {children}
        </main>
        <RightSidebar />
        {showCreatePost && (
          <CreatePostModal
            onClose={() => setShowCreatePost(false)}
            onPostCreated={() => { triggerRefresh(); setShowCreatePost(false); }}
          />
        )}
      </div>
    </LayoutRefreshContext.Provider>
  );
};

export default Layout;
