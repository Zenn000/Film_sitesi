"use client";

import { useState, useEffect, useRef } from "react";
import {
  Play,
  Plus,
  Star,
  TrendingUp,
  Film,
  Clock,
  Award,
  Users,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  Heart,
  Bookmark,
  LogIn,
  LogOut,
  User,
} from "lucide-react";
// HATA DÜZELTMESİ: Firebase SDK'sından gerekli tüm fonksiyonlar içe aktarıldı.
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

// HATA DÜZELTMESİ: Firebase yapılandırması ve başlatılması doğrudan bu dosyaya eklendi.
// Gerçek bir uygulamada bu bilgileri ortam değişkenlerinden (environment variables) almak daha güvenlidir.
const firebaseConfig = {
  apiKey: "AIzaSyAF-eSQlw6WnoACHPnanqFGw0ZUQvOkWUw",
  authDomain: "film-puanlama-sitesi.firebaseapp.com",
  projectId: "film-puanlama-sitesi",
  storageBucket: "film-puanlama-sitesi.firebasestorage.app",
  messagingSenderId: "921254939657",
  appId: "1:921254939657:web:9f453d4852ad6183f4bcd8",
  measurementId: "G-PWGJ889RWH"
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HATA DÜZELTMESİ: Navbar bileşeni, import hatasını çözmek için doğrudan bu dosyaya taşındı.
function Navbar({ 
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
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm || '');

  const userDropdownRef = useRef(null);
  const menuDropdownRef = useRef(null);

  const safeWatchlist = Array.isArray(watchlist) ? watchlist : [];
  const safeSearchSuggestions = Array.isArray(searchSuggestions) ? searchSuggestions : [];
  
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

  const handleInputChange = (event) => {
    setLocalSearchTerm(event.target.value);
    handleSearch(event);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/30 border-b border-white/10">
      <div className="container mx-auto px-6">
        <nav className="flex justify-between items-center py-4 gap-6">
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
                <div className="absolute top-full left-0 mt-2 backdrop-blur-2xl bg-black/60 rounded-2xl border border-white/10 min-w-[240px] transition-all duration-300 shadow-2xl shadow-black/50 overflow-hidden">
                  {[
                    { icon: '🎯', label: 'Top 100 Film' }, { icon: '🎭', label: 'Drama' },
                    { icon: '😂', label: 'Komedi' }, { icon: '💥', label: 'Aksiyon' },
                    { icon: '🚀', label: 'Bilim Kurgu' }, { icon: '👻', label: 'Korku' },
                    { icon: '❤️', label: 'Romantik' }, { icon: '🔍', label: 'Gerilim' }
                  ].map((item, idx) => (
                    <a key={idx} href="#" onClick={(e) => handleLinkClick(e, () => { console.log(`${item.label} kategorisi seçildi.`); setShowMenuDropdown(false); })}
                      className="flex items-center gap-3 px-5 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 border-b border-white/5 last:border-0 group/item">
                      <span className="text-xl transform group-hover/item:scale-125 transition-transform duration-200">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 max-w-2xl relative">
            <div className="flex w-full max-w-lg mx-auto backdrop-blur-md bg-white/5 rounded-2xl overflow-hidden border border-white/10 focus-within:border-white/30 focus-within:bg-white/10 transition-all duration-300 shadow-lg shadow-black/20">
              <input type="text" placeholder="Film, dizi, yönetmen ara..." className="flex-1 px-6 py-3.5 bg-transparent text-white placeholder-white/40 outline-none font-medium"
                value={localSearchTerm} onChange={handleInputChange} onKeyPress={(e) => e.key === 'Enter' && performSearch()} />
              <button className="px-6 bg-gradient-to-r from-white/10 to-white/5 text-white hover:from-white/20 hover:to-white/10 transition-all duration-300 text-xl border-l border-white/10" onClick={performSearch}>🔍</button>
            </div>
            {safeSearchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 backdrop-blur-2xl bg-black/80 border border-white/10 rounded-2xl max-h-96 overflow-y-auto shadow-2xl shadow-black/50">
                {safeSearchSuggestions.map(movie => (
                  <div key={movie.id} className="flex items-center gap-4 p-4 border-b border-white/10 hover:bg-white/10 cursor-pointer transition-all duration-200 group last:border-0" onClick={() => window.location.href = `/film-detay?id=${movie.id}`}>
                    <div className="relative overflow-hidden rounded-lg shadow-lg">
                      <img src={movie.poster} alt={movie.title} className="w-12 h-16 object-cover transform group-hover:scale-110 transition-transform duration-300" onError={(e) => e.target.src = 'https://placehold.co/100x150/000000/FFFFFF?text=Poster'} />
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
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 hover:-translate-y-0.5 font-medium group"
              onClick={() => setShowWatchlistModal(true)}>
              <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">📋</span>
              <span>Watchlist</span>
              <span className="bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-sm text-white rounded-full min-w-[28px] h-7 flex items-center justify-center text-sm font-bold px-2 border border-white/20">
                {safeWatchlist.length}
              </span>
            </button>
            {user ? (
              <div className="relative" ref={userDropdownRef}>
                <button className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 hover:-translate-y-0.5 font-medium group" onClick={() => setShowUserDropdown(!showUserDropdown)}>
                  <img src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'} alt="Profile" className="w-8 h-8 rounded-full border-2 border-white/20 group-hover:border-white/40 transition-all duration-300" />
                  <span>{user.displayName || user.email?.split('@')[0] || 'Kullanıcı'}</span>
                </button>
                {showUserDropdown && (
                  <div className="absolute top-full right-0 mt-2 backdrop-blur-2xl bg-black/80 rounded-2xl border border-white/10 min-w-[280px] shadow-2xl shadow-black/50 overflow-hidden">
                    <div className="flex items-center p-5 gap-4 border-b border-white/10 bg-white/5">
                      <img src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'} alt="Profile" className="w-14 h-14 rounded-full border-2 border-white/20" />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white text-lg truncate">{user.displayName || 'Kullanıcı'}</div>
                        <div className="text-sm text-white/50 truncate">{user.email}</div>
                      </div>
                    </div>
                    <div className="py-2">
                      {[
                        { icon: '📊', label: 'Profilim' }, { icon: '🎬', label: 'İzleme Listem' },
                        { icon: '⭐', label: 'Değerlendirmelerim' }, { icon: '⚙️', label: 'Ayarlar' }
                      ].map((item, idx) => (
                        <a key={idx} href="#" onClick={(e) => handleLinkClick(e, () => { console.log(`${item.label} tıklandı.`); setShowUserDropdown(false); })}
                          className="flex items-center gap-3 px-5 py-3 text-white/70 hover:text-white hover:bg-white/10 transition-all duration-200 group">
                          <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">{item.icon}</span>
                          <span className="font-medium">{item.label}</span>
                        </a>
                      ))}
                      <div className="h-px bg-white/10 my-2 mx-4"></div>
                      <a href="#" className="flex items-center gap-3 px-5 py-3 text-red-400 hover:text-white hover:bg-red-500/20 transition-all duration-200 group"
                        onClick={(e) => handleLinkClick(e, () => { handleSignOut(); setShowUserDropdown(false); })}>
                        <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">🚪</span>
                        <span className="font-medium">Çıkış Yap</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button className="flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-gradient-to-r from-white/10 to-white/5 border border-white/20 text-white rounded-xl hover:from-white/20 hover:to-white/10 hover:border-white/30 transition-all duration-300 hover:shadow-lg hover:shadow-white/10 hover:-translate-y-0.5 font-semibold"
                onClick={() => setShowAuthModal(true)}>
                <span className="text-lg">✨</span>
                <span>Giriş Yap</span>
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}


export default function Home() {
  const [allMovies, setAllMovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [user, setUser] = useState(null);
  const [activeAuthTab, setActiveAuthTab] = useState("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWatchlistModal, setShowWatchlistModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [currentRatingMovie, setCurrentRatingMovie] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [hoveredMovie, setHoveredMovie] = useState(null);

  useEffect(() => {
    loadMovies();
    const savedWatchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
    setWatchlist(savedWatchlist);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (allMovies.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % Math.min(5, allMovies.length));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [allMovies]);

  const loadMovies = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "movies"));
      const movies = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        movies.push({
          id: doc.id,
          title: data.title || "İsimsiz Film",
          year: data.year || "Bilinmiyor",
          genre: data.genre || ["Belirsiz"],
          rating: data.rating || 0,
          poster:
            data.poster || "https://source.unsplash.com/random/300x450/?movie",
          description: data.description || "Açıklama yok",
          director: data.director || "Bilinmiyor",
          actors: data.actors || ["Bilinmiyor"],
          voteCount: data.voteCount || 0,
          
          // YENİ EKLENEN ALAN:
          // Databaseden 'sliderImage' alanını okumaya çalış.
          // Eğer yoksa, bu değeri 'null' olarak ata.
          sliderImage: data.sliderImage || null 
        });
      });

      setAllMovies(movies);
    } catch (error) {
      console.error("Filmler yüklenirken hata:", error);
    }
  };

  const toggleWatchlist = (movie) => {
    let newWatchlist;
    const existingIndex = watchlist.findIndex((m) => m.id === movie.id);

    if (existingIndex > -1) {
      newWatchlist = watchlist.filter((m) => m.id !== movie.id);
    } else {
      newWatchlist = [...watchlist, movie];
    }

    setWatchlist(newWatchlist);
    localStorage.setItem("watchlist", JSON.stringify(newWatchlist));
  };

  const isInWatchlist = (movieId) => {
    return watchlist.some((m) => m.id === movieId);
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.length < 2) {
      setSearchSuggestions([]);
      return;
    }

    const filtered = allMovies
      .filter(
        (movie) =>
          movie.title.toLowerCase().includes(value.toLowerCase()) ||
          (Array.isArray(movie.genre) &&
            movie.genre.some((g) =>
              g.toLowerCase().includes(value.toLowerCase())
            )) ||
          movie.director.toLowerCase().includes(value.toLowerCase())
      )
      .slice(0, 5);

    setSearchSuggestions(filtered);
  };

  const handleSignInWithEmail = async (e, isLogin) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      setShowAuthModal(false);
    } catch (error) {
      console.error("Auth hatası:", error);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setShowAuthModal(false);
    } catch (error) {
      console.error("Google giriş hatası:", error);
    }
  };

  const handleSignOut = () => {
    signOut(auth);
  };

  const openRatingModal = (movie) => {
    setCurrentRatingMovie(movie);
    setSelectedRating(0);
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (selectedRating > 0 && currentRatingMovie) {
      try {
        const movieRef = doc(db, "movies", currentRatingMovie.id);
        const movieDoc = await getDoc(movieRef);

        if (movieDoc.exists()) {
          const movieData = movieDoc.data();
          const currentRatings = movieData.ratings || [];
          const currentVoteCount = movieData.voteCount || 0;

          const newRatings = [...currentRatings, selectedRating];
          const newVoteCount = currentVoteCount + 1;
          const newAverage =
            newRatings.reduce((a, b) => a + b, 0) / newRatings.length;

          await updateDoc(movieRef, {
            ratings: newRatings,
            voteCount: newVoteCount,
            rating: parseFloat(newAverage.toFixed(1)),
          });

          loadMovies();
        }

        setShowRatingModal(false);
        setSelectedRating(0);
        setCurrentRatingMovie(null);
      } catch (error) {
        console.error("Puan kaydedilirken hata:", error);
      }
    }
  };

  const topMovies = [...allMovies]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const popularMovies = allMovies.slice(0, 12);

  const topRatedMovies = [...allMovies]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 12);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar 
        user={user}
        watchlist={watchlist}
        searchTerm={searchTerm}
        searchSuggestions={searchSuggestions}
        handleSearch={handleSearch}
        performSearch={() => setSearchSuggestions([])}
        setShowAuthModal={setShowAuthModal}
        setShowWatchlistModal={setShowWatchlistModal}
        handleSignOut={handleSignOut}
      />

      <section className="relative pt-20 pb-8">
        <div className="container mx-auto px-6">
          {topMovies.length > 0 && (
            <div className="relative h-[600px] rounded-3xl overflow-hidden shadow-2xl">
              <div
                className="flex h-full transition-transform duration-700 ease-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {topMovies.map((movie) => (
                  <div key={movie.id} className="min-w-full h-full relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />

                    <img
                      src={movie.sliderImage || movie.poster}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                      onError={(e) =>
                        (e.target.src =
                          "https://source.unsplash.com/random/1600x900/?movie")
                      }
                    />

                    <div className="absolute bottom-0 left-0 right-0 p-12 z-20">
                      <div className="max-w-3xl">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full uppercase">
                            En Popüler
                          </span>
                          <div className="flex items-center gap-2 text-yellow-400">
                            <Star className="w-5 h-5 fill-yellow-400" />
                            <span className="text-xl font-bold">
                              {movie.rating?.toFixed(1)}
                            </span>
                          </div>
                        </div>

                        <h1 className="text-6xl font-bold mb-4 text-white drop-shadow-2xl">
                          {movie.title}
                        </h1>

                        <div className="flex items-center gap-6 mb-6 text-lg text-gray-300">
                          <span className="flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            {movie.year}
                          </span>
                          <span className="flex items-center gap-2">
                            <Film className="w-5 h-5" />
                            {Array.isArray(movie.genre)
                              ? movie.genre.join(", ")
                              : movie.genre}
                          </span>
                          <span className="flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            {movie.voteCount} oy
                          </span>
                        </div>

                        <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-2xl">
                          {movie.description}
                        </p>

                        <div className="flex items-center gap-4">
                          <button
                            onClick={() =>
                              (window.location.href = `/film-detay?id=${movie.id}`)
                            }
                            className="px-8 py-4 bg-red-600 hover:bg-red-700 rounded-full transition-all flex items-center gap-3 text-lg font-semibold shadow-lg shadow-red-900/50 hover:scale-105"
                          >
                            <Play className="w-5 h-5 fill-white" />
                            Detayları Gör
                          </button>
                          <button
                            onClick={() => toggleWatchlist(movie)}
                            className="px-8 py-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-full transition-all flex items-center gap-3 text-lg font-semibold border border-white/20"
                          >
                            <Plus className="w-5 h-5" />
                            Listem
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() =>
                  setCurrentSlide(
                    (currentSlide - 1 + topMovies.length) % topMovies.length
                  )
                }
                className="absolute left-6 top-1/2 -translate-y-1/2 z-30 p-3 bg-black/50 hover:bg-black/80 rounded-full transition-all backdrop-blur-sm"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() =>
                  setCurrentSlide((currentSlide + 1) % topMovies.length)
                }
                className="absolute right-6 top-1/2 -translate-y-1/2 z-30 p-3 bg-black/50 hover:bg-black/80 rounded-full transition-all backdrop-blur-sm"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                {topMovies.map((_, index) => (
                  <button
                    key={index}
                    className={`h-1 rounded-full transition-all ${
                      index === currentSlide
                        ? "bg-red-600 w-8"
                        : "bg-white/30 w-4"
                    }`}
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <main className="container mx-auto px-6 py-12">
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-red-600" />
              <h2 className="text-4xl font-bold">Popüler Filmler</h2>
            </div>
            <div className="h-1 flex-1 ml-8 bg-gradient-to-r from-red-600 to-transparent"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {popularMovies.length > 0 ? (
              popularMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isInWatchlist={isInWatchlist(movie.id)}
                  onToggleWatchlist={toggleWatchlist}
                  onRateMovie={openRatingModal}
                  hoveredMovie={hoveredMovie}
                  setHoveredMovie={setHoveredMovie}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-gray-500">
                <Film className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Filmler yükleniyor...</p>
              </div>
            )}
          </div>
        </div>

        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-red-600" />
              <h2 className="text-4xl font-bold">En Çok Puanlananlar</h2>
            </div>
            <div className="h-1 flex-1 ml-8 bg-gradient-to-r from-red-600 to-transparent"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {topRatedMovies.length > 0 ? (
              topRatedMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isInWatchlist={isInWatchlist(movie.id)}
                  onToggleWatchlist={toggleWatchlist}
                  onRateMovie={openRatingModal}
                  hoveredMovie={hoveredMovie}
                  setHoveredMovie={setHoveredMovie}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-gray-500">
                <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Filmler yükleniyor...</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {showWatchlistModal && (
        <Modal onClose={() => setShowWatchlistModal(false)}>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-900/30 rounded-full mb-4">
              <Bookmark className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-3xl font-bold">İzleme Listem</h2>
            <p className="text-gray-400 mt-2">
              Kaydettiğiniz filmler burada görünüyor
            </p>
          </div>

          <div className="max-h-[500px] overflow-y-auto space-y-3">
            {watchlist.length > 0 ? (
              watchlist.map((movie) => (
                <div
                  key={movie.id}
                  className="flex items-center gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors group"
                >
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-20 h-28 object-cover rounded-lg"
                    onError={(e) =>
                      (e.target.src =
                        "https://source.unsplash.com/random/300x450/?movie")
                    }
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-1">{movie.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-400">
                      <span>{movie.year}</span>
                      <span>•</span>
                      <span>
                        {Array.isArray(movie.genre)
                          ? movie.genre.join(", ")
                          : movie.genre}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-2 text-yellow-400">
                      <Star className="w-4 h-4 fill-yellow-400" />
                      <span className="font-semibold">
                        {movie.rating?.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <button
                    className="px-4 py-2 bg-red-600/20 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                    onClick={() => toggleWatchlist(movie)}
                  >
                    Kaldır
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-20">
                <Bookmark className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-500 text-lg">Listeniz henüz boş</p>
                <p className="text-gray-600 text-sm mt-2">
                  Beğendiğiniz filmleri kaydedin
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {showRatingModal && currentRatingMovie && (
        <Modal onClose={() => setShowRatingModal(false)}>
          <div className="text-center max-w-md mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-900/30 rounded-full mb-4">
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
            <h2 className="text-3xl font-bold mb-2">
              {currentRatingMovie.title}
            </h2>
            <p className="text-gray-400 mb-8">Filmi puanlayın</p>

            <div className="flex justify-center gap-4 mb-8">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  className={`text-6xl transition-all ${
                    rating <= selectedRating
                      ? "text-yellow-400 scale-110"
                      : "text-gray-700 hover:text-gray-600"
                  }`}
                  onClick={() => setSelectedRating(rating)}
                >
                  {rating <= selectedRating ? "★" : "☆"}
                </button>
              ))}
            </div>

            {selectedRating > 0 && (
              <div className="text-4xl font-bold text-yellow-400 mb-8">
                {selectedRating}.0 / 5.0
              </div>
            )}

            <div className="flex gap-4">
              <button
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
                onClick={() => setShowRatingModal(false)}
              >
                İptal
              </button>
              <button
                className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={submitRating}
                disabled={selectedRating === 0}
              >
                Puanı Gönder
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showAuthModal && (
        <Modal onClose={() => setShowAuthModal(false)}>
          <div className="max-w-md mx-auto">
            <div className="flex border-b border-gray-800 mb-6">
              <button
                className={`flex-1 py-4 font-semibold transition-colors ${
                  activeAuthTab === "login"
                    ? "text-red-500 border-b-2 border-red-500"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                onClick={() => setActiveAuthTab("login")}
              >
                Giriş Yap
              </button>
              <button
                className={`flex-1 py-4 font-semibold transition-colors ${
                  activeAuthTab === "register"
                    ? "text-red-500 border-b-2 border-red-500"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                onClick={() => setActiveAuthTab("register")}
              >
                Kayıt Ol
              </button>
            </div>

            {activeAuthTab === "login" ? (
              <form
                onSubmit={(e) => handleSignInWithEmail(e, true)}
                className="space-y-4"
              >
                <button
                  type="button"
                  className="w-full py-3 bg-white text-gray-900 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-100 transition-colors font-semibold"
                  onClick={handleGoogleSignIn}
                >
                  <img
                    src="https://developers.google.com/identity/images/g-logo.png"
                    alt="Google"
                    className="w-5 h-5"
                  />
                  Google ile Giriş Yap
                </button>

                <div className="relative text-center my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-800"></div>
                  </div>
                  <div className="relative bg-gray-900 px-4 text-gray-500 text-sm">
                    veya
                  </div>
                </div>

                <input
                  type="email"
                  name="email"
                  placeholder="E-posta adresiniz"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-600 transition-colors"
                  required
                />

                <input
                  type="password"
                  name="password"
                  placeholder="Şifreniz"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-600 transition-colors"
                  required
                />

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-xl transition-all font-semibold"
                >
                  Giriş Yap
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => handleSignInWithEmail(e, false)}
                className="space-y-4"
              >
                <button
                  type="button"
                  className="w-full py-3 bg-white text-gray-900 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-100 transition-colors font-semibold"
                  onClick={handleGoogleSignIn}
                >
                  <img
                    src="https://developers.google.com/identity/images/g-logo.png"
                    alt="Google"
                    className="w-5 h-5"
                  />
                  Google ile Kayıt Ol
                </button>

                <div className="relative text-center my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-800"></div>
                  </div>
                  <div className="relative bg-gray-900 px-4 text-gray-500 text-sm">
                    veya
                  </div>
                </div>

                <input
                  type="text"
                  name="name"
                  placeholder="Adınız ve Soyadınız"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-600 transition-colors"
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="E-posta adresiniz"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-600 transition-colors"
                  required
                />

                <input
                  type="password"
                  name="password"
                  placeholder="Şifreniz (min. 6 karakter)"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-600 transition-colors"
                  required
                  minLength={6}
                />

                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="terms"
                    className="mt-1 w-4 h-4 accent-red-600"
                    required
                  />
                  <label htmlFor="terms" className="text-sm text-gray-400">
                    <a href="#" className="text-red-500 hover:underline">
                      Kullanım koşullarını
                    </a>{" "}
                    okudum ve kabul ediyorum
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-xl transition-all font-semibold"
                >
                  Hesap Oluştur
                </button>
              </form>
            )}
          </div>
        </Modal>
      )}

      <footer className="bg-gradient-to-b from-black to-gray-900 border-t border-gray-800 py-12 mt-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
                  <Film className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
                  CINEMATIC
                </span>
              </div>
              <p className="text-gray-400 text-sm">
                Film dünyasının en büyük platformu. Binlerce filmi keşfedin,
                puanlayın ve izleme listenizi oluşturun.
              </p>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-red-500">Keşfet</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-red-500 transition-colors">Popüler Filmler</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">En Yeni Filmler</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">En İyi Puanlananlar</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Kategoriler</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-red-500">Hakkımızda</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-red-500 transition-colors">Biz Kimiz</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">İletişim</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Kariyer</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Blog</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-red-500">Yasal</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-red-500 transition-colors">Kullanım Koşulları</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Gizlilik Politikası</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Çerez Politikası</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">KVKK</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-500 text-sm">
              © 2024 CINEMATIC. Tüm hakları saklıdır.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MovieCard({
  movie,
  isInWatchlist,
  onToggleWatchlist,
  onRateMovie,
  hoveredMovie,
  setHoveredMovie,
}) {
  const handleCardClick = () => {
    window.location.href = `/film-detay?id=${movie.id}`;
  };

  const handleWatchlistClick = (e) => {
    e.stopPropagation();
    onToggleWatchlist(movie);
  };

  const handleRateClick = (e) => {
    e.stopPropagation();
    onRateMovie(movie);
  };

  return (
    <div
      className="group relative cursor-pointer"
      onMouseEnter={() => setHoveredMovie(movie.id)}
      onMouseLeave={() => setHoveredMovie(null)}
      onClick={handleCardClick}
    >
      <div className="relative overflow-hidden rounded-2xl aspect-[2/3] bg-gray-900">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
          onError={(e) =>
            (e.target.src = "https://source.unsplash.com/random/300x450/?movie")
          }
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="font-bold text-lg mb-2 line-clamp-2">
              {movie.title}
            </h3>

            <div className="flex items-center gap-2 mb-3 text-sm text-gray-300">
              <span>{movie.year}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-yellow-400" />
                {movie.rating?.toFixed(1)}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm font-semibold flex items-center justify-center gap-2"
                onClick={handleRateClick}
              >
                <Star className="w-4 h-4" />
                Puan Ver
              </button>
              <button
                className={`p-2 rounded-lg transition-all ${
                  isInWatchlist
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-gray-800 hover:bg-gray-700"
                }`}
                onClick={handleWatchlistClick}
              >
                {isInWatchlist ? (
                  <Heart className="w-5 h-5 fill-white" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="absolute top-3 right-3 px-2 py-1 bg-black/80 backdrop-blur-sm rounded-lg flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-bold">{movie.rating?.toFixed(1)}</span>
        </div>

        {isInWatchlist && (
          <div className="absolute top-3 left-3 p-2 bg-green-600 rounded-lg">
            <Bookmark className="w-4 h-4 fill-white" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-red-500 transition-colors">
          {movie.title}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {movie.year} •{" "}
          {Array.isArray(movie.genre) ? movie.genre[0] : movie.genre}
        </p>
      </div>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 rounded-2xl p-8 w-full max-w-2xl border border-gray-800 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-500 hover:bg-gray-800 rounded-full transition-all"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>
        {children}
      </div>
    </div>
  );
}

