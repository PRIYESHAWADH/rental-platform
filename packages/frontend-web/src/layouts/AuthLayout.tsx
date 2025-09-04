import { Outlet, Link } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="bg-white py-4 shadow-sm">
        <div className="container mx-auto px-4">
          <Link to="/" className="text-xl font-bold text-primary-600">
            Rental Platform
          </Link>
        </div>
      </header>
      
      <main className="flex flex-grow items-center justify-center py-12">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
          <Outlet />
        </div>
      </main>
      
      <footer className="bg-white py-4 text-center text-sm text-gray-500">
        <div className="container mx-auto px-4">
          &copy; {new Date().getFullYear()} Rental Platform. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;