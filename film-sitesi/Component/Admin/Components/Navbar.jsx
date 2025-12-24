// app/components/Navbar.jsx
import { FiMenu, FiBell, FiUser } from 'react-icons/fi';

export default function Navbar({ setSidebarOpen }) {
  return (
    <header className="relative z-10 h-16 flex items-center justify-between bg-white dark:bg-gray-800 shadow-md px-4 sm:px-6">
      {/* Mobil Menü Butonu */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden"
        aria-label="Open sidebar"
      >
        <FiMenu size={24} />
      </button>
      
      {/* (Opsiyonel) Masaüstü Başlık veya Arama Çubuğu */}
      <div className="hidden lg:block">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white">Dashboard</h1>
      </div>

      {/* Sağ Taraf Öğeleri */}
      <div className="flex items-center space-x-4">
        <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          <FiBell size={20} />
        </button>

        <div className="relative">
          <button className="flex items-center text-left focus:outline-none">
            <span className="sr-only">Open user menu</span>
            <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
              <FiUser size={18} className="text-gray-600" />
            </div>
            <div className="hidden md:block ml-2">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Admin User</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">admin@example.com</p>
            </div>
          </button>
          
          {/* (Opsiyonel) Dropdown Menü buraya eklenebilir */}
        </div>
      </div>
    </header>
  );
}