// app/components/Sidebar.jsx
import Link from 'next/link';
import { 
  FiHome, 
  FiBarChart2, 
  FiUsers, 
  FiSettings, 
  FiLogOut,
  FiX 
} from 'react-icons/fi'; // react-icons'dan ikonlar

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const navItems = [
    { name: 'Film Ekle', icon: FiHome, href: '/admin/film-ekle' },
    { name: 'Analytics', icon: FiBarChart2, href: '/admin/analytics' },
    { name: 'Users', icon: FiUsers, href: '/admin/users' },
    { name: 'Settings', icon: FiSettings, href: '/admin/settings' },
  ];

  return (
    <>
      {/* Mobil: Overlay */}
      <div
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white dark:bg-gray-800 shadow-lg overflow-y-auto transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo ve Kapatma Butonu */}
        <div className="flex items-center justify-between p-4 h-16 border-b dark:border-gray-700">
          <span className="text-2xl font-bold text-gray-800 dark:text-white">
            AdminPanel
          </span>
          {/* Mobil Kapatma Butonu */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-500 dark:text-gray-400 lg:hidden"
            aria-label="Close sidebar"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Navigasyon */}
        <nav className="flex-1 px-2 py-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center px-4 py-2 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </Link>
          ))}
        </nav>
        
        {/* Alt Kısım (Örn: Çıkış) */}
        <div className="absolute bottom-0 w-full border-t dark:border-gray-700">
          <Link
            href="/logout"
            className="flex items-center px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <FiLogOut className="w-5 h-5 mr-3" />
            Logout
          </Link>
        </div>
      </div>
    </>
  );
}