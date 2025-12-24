"use client";

import { useState, useEffect, useRef } from 'react';

export default function Navbar({ 
  user, 
  watchlist = [], 
  searchTerm = '', 
  searchSuggestions = [], 
  handleSearch = () => {}, 
  performSearch = () => {}, 
  setShowAuthModal = () => {}, 
  setShowWatchlistModal = () => {}, 
  handleSignOut = () => {} 
}) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  
  // DÜZELTME: Arama çubuğuna yazılabilmesi için local state eklendi.
  // Bu, üst componentten gelen prop güncellenmese bile kullanıcının yazdığını anında görmesini sağlar.
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm || '');

  const userDropdownRef = useRef(null);
  const menuDropdownRef = useRef(null);

  const safeWatchlist = Array.isArray(watchlist) ? watchlist : [];
  const safeSearchSuggestions = Array.isArray(searchSuggestions) ? searchSuggestions : [];
  
  // DÜZELTME: Eğer üst componentten gelen `searchTerm` prop'u değişirse (örneğin arama temizlenirse),
  // local state'i de güncellemek için bir useEffect eklendi.
  useEffect(() => {
    setLocalSearchTerm(searchTerm || '');
  }, [searchTerm]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
      if (menuDropdownRef.current && !menuDropdownRef.current.contains(event.target)) {
        setShowMenuDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userDropdownRef, menuDropdownRef]);

  const handleLinkClick = (e, callback) => {
    e.preventDefault(); 
    if (callback) {
      callback();
    }
  };

  // DÜZELTME: Arama input'u için yeni bir handler fonksiyonu.
  // Bu fonksiyon hem local state'i günceller hem de üst component'e bilgiyi gönderir.
  const handleInputChange = (event) => {
    setLocalSearchTerm(event.target.value); // Kullanıcının yazdığını anında göstermek için.
    handleSearch(event); // Üst component'teki arama mantığını tetiklemek için.
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/30 border-b border-white/10">
      <div className="container mx-auto px-6">
        <nav className="flex justify-between items-center py-4 gap-6">
          {/* Logo & Menu */}
          <div className="flex items-center gap-4">
            <a href="/" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all duration-300 group">
              <div className="text-3xl transform group-hover:scale-110 transition-transform duration-300">🎬</div>
              <span className="text-2xl font-black bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                FILMPAD
              </span>
            </a>
            
            <div className="relative" ref={menuDropdownRef}>
              <button 
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="p-3 rounded-xl backdrop-blur-md bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 group"
              >
                <div className="flex flex-col gap-1.5">
                  <span className="w-6 h-0.5 bg-white rounded-full transition-all duration-300 group-hover:w-7"></span>
                  <span className="w-6 h-0.5 bg-white rounded-full transition-all duration-300"></span>
                  <span className="w-6 h-0.5 bg-white rounded-full transition-all duration-300 group-hover:w-4"></span>
                </div>
              </button>
              
              {showMenuDropdown && (
                <div className="absolute top-full left-0 mt-2 backdrop-blur-2xl bg-black/60 rounded-2xl border border-white/10 min-w-[240px] transition-all duration-300 shadow-2xl shadow-black/50 overflow-hidden animate-fade-in-down">
                  {[
                    { icon: '🎯', label: 'Top 100 Film' },
                    { icon: '🎭', label: 'Drama' },
                    { icon: '😂', label: 'Komedi' },
                    { icon: '💥', label: 'Aksiyon' },
                    { icon: '🚀', label: 'Bilim Kurgu' },
                    { icon: '👻', label: 'Korku' },
                    { icon: '❤️', label: 'Romantik' },
                    { icon: '🔍', label: 'Gerilim' }
                  ].map((item, idx) => (
                    <a 
                      key={idx}
                      href="#" 
                      onClick={(e) => handleLinkClick(e, () => {
                        console.log(`${item.label} kategorisi seçildi.`);
                        setShowMenuDropdown(false);
                      })}
                      className="flex items-center gap-3 px-5 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 border-b border-white/5 last:border-0 group/item"
                    >
                      <span className="text-xl transform group-hover/item:scale-125 transition-transform duration-200">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl relative">
            <div className="flex w-full max-w-lg mx-auto backdrop-blur-md bg-white/5 rounded-2xl overflow-hidden border border-white/10 focus-within:border-white/30 focus-within:bg-white/10 transition-all duration-300 shadow-lg shadow-black/20">
              <input 
                type="text" 
                placeholder="Film, dizi, yönetmen ara..." 
                className="flex-1 px-6 py-3.5 bg-transparent text-white placeholder-white/40 outline-none font-medium"
                value={localSearchTerm} // DEĞİŞİKLİK: Değer artık local state'ten geliyor.
                onChange={handleInputChange} // DEĞİŞİKLİK: Yeni handler kullanılıyor.
                onKeyPress={(e) => e.key === 'Enter' && performSearch()}
              />
              <button 
                className="px-6 bg-gradient-to-r from-white/10 to-white/5 text-white hover:from-white/20 hover:to-white/10 transition-all duration-300 text-xl border-l border-white/10"
                onClick={performSearch}
              >
                🔍
              </button>
            </div>
            
            {safeSearchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 backdrop-blur-2xl bg-black/80 border border-white/10 rounded-2xl max-h-96 overflow-y-auto shadow-2xl shadow-black/50">
                {safeSearchSuggestions.map(movie => (
                  <div 
                    key={movie.id} 
                    className="flex items-center gap-4 p-4 border-b border-white/10 hover:bg-white/10 cursor-pointer transition-all duration-200 group last:border-0"
                    onClick={() => window.location.href = `/film-detay?id=${movie.id}`}
                  >
                    <div className="relative overflow-hidden rounded-lg shadow-lg">
                      <img 
                        src={movie.poster} 
                        alt={movie.title}
                        className="w-12 h-16 object-cover transform group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => e.target.src = 'https://placehold.co/100x150/000000/FFFFFF?text=Poster'}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-white text-lg">{movie.title}</div>
                      <div className="text-sm text-white/50 font-medium">
                        {movie.year} • {Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Watchlist & Auth */}
          <div className="flex items-center gap-3">
            <button 
              className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 hover:-translate-y-0.5 font-medium group"
              // DÜZELTME: Butonun çalıştığını doğrulamak için konsola mesaj yazdırılıyor.
              onClick={() => {
                console.log("Watchlist butonuna tıklandı! Üst component'in modalı göstermesi gerekiyor.");
                setShowWatchlistModal(true)
              }}
            >
              <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">📋</span>
              <span>Watchlist</span>
              <span className="bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-sm text-white rounded-full min-w-[28px] h-7 flex items-center justify-center text-sm font-bold px-2 border border-white/20">
                {safeWatchlist.length}
              </span>
            </button>
            
            {user ? (
              <div className="relative" ref={userDropdownRef}>
                <button 
                  className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 hover:-translate-y-0.5 font-medium group"
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                >
                  <img 
                    src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full border-2 border-white/20 group-hover:border-white/40 transition-all duration-300"
                  />
                  <span>{user.displayName || user.email?.split('@')[0] || 'Kullanıcı'}</span>
                </button>
                
                {showUserDropdown && (
                  <div className="absolute top-full right-0 mt-2 backdrop-blur-2xl bg-black/80 rounded-2xl border border-white/10 min-w-[280px] shadow-2xl shadow-black/50 overflow-hidden animate-fade-in-down">
                    <div className="flex items-center p-5 gap-4 border-b border-white/10 bg-white/5">
                      <img 
                        src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'} 
                        alt="Profile" 
                        className="w-14 h-14 rounded-full border-2 border-white/20"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white text-lg truncate">{user.displayName || 'Kullanıcı'}</div>
                        <div className="text-sm text-white/50 truncate">{user.email}</div>
                      </div>
                    </div>
                    <div className="py-2">
                      {[
                        { icon: '📊', label: 'Profilim' },
                        { icon: '🎬', label: 'İzleme Listem' },
                        { icon: '⭐', label: 'Değerlendirmelerim' },
                        { icon: '⚙️', label: 'Ayarlar' }
                      ].map((item, idx) => (
                        <a 
                          key={idx}
                          href="#" 
                          onClick={(e) => handleLinkClick(e, () => {
                             console.log(`${item.label} tıklandı.`);
                             setShowUserDropdown(false);
                          })}
                          className="flex items-center gap-3 px-5 py-3 text-white/70 hover:text-white hover:bg-white/10 transition-all duration-200 group"
                        >
                          <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">{item.icon}</span>
                          <span className="font-medium">{item.label}</span>
                        </a>
                      ))}
                      <div className="h-px bg-white/10 my-2 mx-4"></div>
                      <a 
                        href="#" 
                        className="flex items-center gap-3 px-5 py-3 text-red-400 hover:text-white hover:bg-red-500/20 transition-all duration-200 group"
                        onClick={(e) => handleLinkClick(e, () => {
                          handleSignOut();
                          setShowUserDropdown(false);
                        })}
                      >
                        <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">🚪</span>
                        <span className="font-medium">Çıkış Yap</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-gradient-to-r from-white/10 to-white/5 border border-white/20 text-white rounded-xl hover:from-white/20 hover:to-white/10 hover:border-white/30 transition-all duration-300 hover:shadow-lg hover:shadow-white/10 hover:-translate-y-0.5 font-semibold"
                // DÜZELTME: Butonun çalıştığını doğrulamak için konsola mesaj yazdırılıyor.
                onClick={() => {
                  console.log("Giriş Yap butonuna tıklandı! Üst component'in modalı göstermesi gerekiyor.");
                  setShowAuthModal(true);
                }}
              >
                <span className="text-lg">✨</span>
                <span>Giriş Yap</span>
              </button>
            )}
          </div>
        </nav>
      </div>
      <style jsx global>{`
        @keyframes fade-in-down {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
          animation: fade-in-down 0.3s ease-out forwards;
        }
      `}</style>
    </header>
  );
}

