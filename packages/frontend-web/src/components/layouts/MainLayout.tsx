import { Outlet } from 'react-router-dom';

import Header from '../ui/Header';
import Footer from '../ui/Footer';

const MainLayout = () => {
  // Initialize i18n

  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;