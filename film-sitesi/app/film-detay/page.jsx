"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Play, Plus, Star, Clock, Calendar, Users, Award, Film, Bookmark, 
  Heart, Share2, MessageCircle, Send, User, ChevronRight, Info, 
  TrendingUp, X
} from 'lucide-react';
import { initializeApp } from "firebase/app";
import { 
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut 
} from 'firebase/auth';
import { 
  getFirestore, doc, getDoc, collection, getDocs, addDoc, query, 
  where, orderBy, updateDoc
} from 'firebase/firestore';

// KULLANICI BİLGİLERİ EKLENDİ: Firebase projenizin bilgileriyle güncellendi.
const firebaseConfig = {
  apiKey: "AIzaSyAF-eSQlw6WnoACHPnanqFGw0ZUQvOkWUw",
  authDomain: "film-puanlama-sitesi.firebaseapp.com",
  projectId: "film-puanlama-sitesi",
  storageBucket: "film-puanlama-sitesi.appspot.com",
  messagingSenderId: "921254939657",
  appId: "1:921254939657:web:9f453d4852ad6183f4bcd8",
  measurementId: "G-PWGJ889RWH"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Navbar Bileşeni
function Navbar({ 
  user, watchlist = [], setShowAuthModal = () => {}, 
  setShowWatchlistModal = () => {}, handleSignOut = () => {} 
}) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userDropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userDropdownRef]);

  const handleLinkClick = (e, callback) => {
    e.preventDefault(); 
    if (callback) callback();
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-50 bg-transparent">
      <div className="container mx-auto px-6">
        <nav className="flex justify-between items-center py-4 gap-6">
          <a href="/" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all duration-300 group">
            <div className="text-3xl transform group-hover:scale-110 transition-transform duration-300">🎬</div>
            <span className="text-2xl font-black bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              FILMPAD
            </span>
          </a>
          <div className="flex items-center gap-3">
            <button 
              className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 font-medium group"
              onClick={() => setShowWatchlistModal(true)}
            >
              <span className="text-lg transform group-hover:scale-110 transition-transform duration-200">📋</span>
              <span>Watchlist</span>
              <span className="bg-white/10 text-white rounded-full min-w-[28px] h-7 flex items-center justify-center text-sm font-bold px-2 border border-white/20">
                {Array.isArray(watchlist) ? watchlist.length : 0}
              </span>
            </button>
            {user ? (
              <div className="relative" ref={userDropdownRef}>
                <button className="flex items-center gap-3 px-5 py-3 backdrop-blur-md bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all duration-300 group" onClick={() => setShowUserDropdown(!showUserDropdown)}>
                  <img src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'} alt="Profile" className="w-8 h-8 rounded-full border-2 border-white/20" />
                  <span>{user.displayName || user.email?.split('@')[0] || 'Kullanıcı'}</span>
                </button>
                {showUserDropdown && (
                  <div className="absolute top-full right-0 mt-2 bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 min-w-[280px] shadow-2xl overflow-hidden">
                    <div className="p-2">
                       {/* HATA DÜZELTMESİ: Tekrarlanan onClick özelliği kaldırıldı. */}
                       <a href="#" className="flex items-center gap-3 px-5 py-3 text-red-400 hover:text-white hover:bg-red-500/20 transition-all duration-200 group"
                        onClick={(e) => handleLinkClick(e, handleSignOut)}>
                        <span className="text-lg">🚪</span>
                        <span className="font-medium">Çıkış Yap</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold"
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

// Modal Bileşeni
function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4" onClick={onClose}>
      <div className="bg-gray-900 rounded-2xl p-8 w-full max-w-md border border-gray-800 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
        <button className="absolute top-4 right-4 p-2 text-gray-500 hover:text-red-500 rounded-full transition-colors" onClick={onClose}>
          <X className="w-6 h-6" />
        </button>
        {children}
      </div>
    </div>
  );
}

export default function FilmDetay() {
  const [film, setFilm] = useState(null);
  const [yorumlar, setYorumlar] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [user, setUser] = useState(null);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [userName, setUserName] = useState('');
  const [id, setId] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWatchlistModal, setShowWatchlistModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [activeAuthTab, setActiveAuthTab] = useState("login");

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const filmId = searchParams.get('id');
    if (filmId) {
      setId(filmId);
      loadFilmDetay(filmId);
      loadYorumlar(filmId);
    }
    
    const savedWatchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
    setWatchlist(savedWatchlist);
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setUserName(currentUser.displayName || currentUser.email?.split('@')[0] || '');
      }
    });
    
    return () => unsubscribe();
  }, []);

  const loadFilmDetay = async (filmId) => {
    try {
      const filmDoc = await getDoc(doc(db, "movies", filmId));
      if (filmDoc.exists()) {
        setFilm({ id: filmDoc.id, ...filmDoc.data() });
      }
    } catch (error) {
      console.error("Film detayları yüklenirken hata:", error);
    }
  };

  const loadYorumlar = async (filmId) => {
    try {
      const yorumlarQuery = query(collection(db, "comments"), where("filmId", "==", filmId), orderBy("tarih", "desc"));
      const querySnapshot = await getDocs(yorumlarQuery);
      const yorumListesi = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setYorumlar(yorumListesi);
    } catch (error) {
      console.error("Yorumlar yüklenirken hata:", error);
      if (error.code === 'failed-precondition') {
          console.error("Firestore hatası: Bu sorgu için bir index oluşturmanız gerekiyor. Lütfen Firebase konsolundaki hata mesajında verilen linki takip edin.");
      }
    }
  };

  const toggleWatchlist = (movie) => {
    let newWatchlist;
    const existingIndex = watchlist.findIndex(m => m.id === movie.id);
    if (existingIndex > -1) {
      newWatchlist = watchlist.filter(m => m.id !== movie.id);
    } else {
      newWatchlist = [...watchlist, movie];
    }
    setWatchlist(newWatchlist);
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
  };

  const isInWatchlist = (movieId) => movieId ? watchlist.some(m => m.id === movieId) : false;

  const yorumGonder = async () => {
    if (!commentText.trim() || !userName.trim()) {
      alert('Lütfen adınızı ve yorumunuzu girin.');
      return;
    }
    try {
      await addDoc(collection(db, "comments"), {
        filmId: id,
        kullaniciAdi: userName.trim(),
        yorum: commentText.trim(),
        tarih: new Date(),
        userPhoto: user?.photoURL || null
      });
      setCommentText('');
      setShowCommentForm(false);
      loadYorumlar(id);
    } catch (error) {
      console.error("Yorum gönderilirken hata:", error);
    }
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
      alert(error.message);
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

  const handleSignOut = () => signOut(auth);

  const submitRating = async () => {
    if (selectedRating > 0 && film) {
      try {
        const movieRef = doc(db, "movies", film.id);
        const movieDoc = await getDoc(movieRef);
        if (movieDoc.exists()) {
          const movieData = movieDoc.data();
          const currentRatings = movieData.ratings || [];
          const newRatings = [...currentRatings, selectedRating];
          const newAverage = newRatings.reduce((a, b) => a + b, 0) / newRatings.length;
          await updateDoc(movieRef, {
            ratings: newRatings,
            voteCount: newRatings.length,
            rating: parseFloat(newAverage.toFixed(1)),
          });
          loadFilmDetay(film.id);
        }
        setShowRatingModal(false);
      } catch (error) {
        console.error("Puan kaydedilirken hata:", error);
      }
    }
  };


  if (!film) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Film className="w-16 h-16 mx-auto mb-4 text-red-500 animate-pulse" />
          <div className="text-xl text-gray-400">Film detayları yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
       <Navbar 
          user={user}
          watchlist={watchlist}
          setShowAuthModal={setShowAuthModal}
          setShowWatchlistModal={setShowWatchlistModal}
          handleSignOut={handleSignOut}
        />

      <div className="relative h-[70vh] overflow-hidden">
        <div className="absolute inset-0">
          <img src={film.poster} alt={film.title} className="w-full h-full object-cover scale-110 blur-sm" onError={(e) => e.target.src = 'https://source.unsplash.com/random/1920x1080/?movie'}/>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
        </div>
        <div className="relative z-10 container mx-auto px-6 h-full flex items-end pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 w-full">
            <div className="hidden lg:block"><img src={film.poster} alt={film.title} className="w-full rounded-2xl shadow-2xl" onError={(e) => e.target.src = 'https://source.unsplash.com/random/300x450/?movie'}/></div>
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 drop-shadow-2xl">{film.title}</h1>
              <div className="flex flex-wrap items-center gap-6 mb-8 text-lg">
                <span className="flex items-center gap-2 text-gray-300"><Calendar className="w-5 h-5" />{film.year}</span>
                <span className="flex items-center gap-2 text-gray-300"><Clock className="w-5 h-5" />{film.duration || '120'} dk</span>
              </div>
              <div className="flex flex-wrap gap-2 mb-8">
                {Array.isArray(film.genre) && film.genre.map((genre, index) => (<span key={index} className="px-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm font-medium">{genre}</span>))}
              </div>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => alert('İzleme özelliği yakında!')} className="px-8 py-4 bg-red-600 hover:bg-red-700 rounded-full transition-all flex items-center gap-3 font-semibold shadow-lg shadow-red-900/50"><Play className="w-5 h-5 fill-white" />İzle</button>
                <button onClick={() => toggleWatchlist(film)} className={`px-8 py-4 rounded-full transition-all flex items-center gap-3 font-semibold ${isInWatchlist(film.id) ? 'bg-green-600 hover:bg-green-700' : 'bg-white/10 hover:bg-white/20'}`}>
                  {isInWatchlist(film.id) ? <><Heart className="w-5 h-5 fill-white" />Listende</> : <><Plus className="w-5 h-5" />Listeye Ekle</>}
                </button>
                <button onClick={() => setShowRatingModal(true)} className="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-full transition-all flex items-center gap-3 font-semibold"><Star className="w-5 h-5" />Puan Ver</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DÜZELTME: Ana içerik bölümü geri eklendi */}
      <main className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Info className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold">Film Hakkında</h2>
              </div>
              <p className="text-gray-300 text-lg leading-relaxed">
                {film.description || 'Açıklama bulunmuyor.'}
              </p>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Award className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold">Yapım Ekibi</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-6 bg-red-600 rounded-full" />
                    <h3 className="font-semibold text-red-500 text-lg">Yönetmen</h3>
                  </div>
                  <p className="text-gray-300 text-lg ml-4">{film.director || 'Bilinmiyor'}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-6 bg-red-600 rounded-full" />
                    <h3 className="font-semibold text-red-500 text-lg">Oyuncular</h3>
                  </div>
                  <p className="text-gray-300 text-lg ml-4">
                    {Array.isArray(film.actors) ? film.actors.join(', ') : (film.actors || 'Bilinmiyor')}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-6 h-6 text-red-500" />
                  <h2 className="text-2xl font-bold">Yorumlar</h2>
                  <span className="px-3 py-1 bg-red-600/20 text-red-500 rounded-full text-sm font-semibold">
                    {yorumlar.length}
                  </span>
                </div>
                <button 
                  onClick={() => setShowCommentForm(!showCommentForm)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Yorum Yap
                </button>
              </div>

              {showCommentForm && (
                <div className="mb-8 p-6 bg-gray-800/50 rounded-xl border border-gray-700">
                  <div className="mb-4">
                    <input 
                      type="text" 
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Adınız" 
                      className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600 transition-colors"
                      readOnly={!!user} // Giriş yapmış kullanıcı adını değiştiremesin
                    />
                  </div>
                  <div className="mb-4">
                    <textarea 
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Yorumunuzu yazın..." 
                      className="w-full p-4 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-600 h-32 resize-none transition-colors"
                    ></textarea>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={yorumGonder}
                      className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2 font-semibold"
                    >
                      <Send className="w-4 h-4" />
                      Gönder
                    </button>
                    <button 
                      onClick={() => setShowCommentForm(false)}
                      className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      İptal
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {yorumlar.length > 0 ? (
                  yorumlar.map(yorum => (
                    <div 
                      key={yorum.id} 
                      className="p-6 bg-gray-800/30 border border-gray-700/50 rounded-xl hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-red-500">
                              {yorum.kullaniciAdi || 'Anonim'}
                            </span>
                            <span className="text-sm text-gray-500">
                              {yorum.tarih?.toDate ? new Date(yorum.tarih.toDate()).toLocaleDateString('tr-TR') : 'Bilinmeyen tarih'}
                            </span>
                          </div>
                          <p className="text-gray-300 leading-relaxed">
                            {yorum.yorum}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-700" />
                    <p className="text-gray-500">Henüz yorum yapılmamış</p>
                    <p className="text-gray-600 text-sm mt-1">İlk yorumu siz yapın!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
           <div className="space-y-6">
             {/* Sağ Sütun */}
          </div>
        </div>
      </main>

      {/* MODALS */}
      {showRatingModal && (
        <Modal onClose={() => setShowRatingModal(false)}>
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">{film.title}</h2>
            <p className="text-gray-400 mb-8">Filmi puanlayın</p>
            <div className="flex justify-center gap-4 mb-8">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button key={rating} className={`text-5xl transition-all ${rating <= selectedRating ? "text-yellow-400 scale-110" : "text-gray-700 hover:text-gray-500"}`} onClick={() => setSelectedRating(rating)}>★</button>
              ))}
            </div>
            <button onClick={submitRating} disabled={selectedRating === 0} className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-50 font-semibold">Puanı Gönder</button>
          </div>
        </Modal>
      )}

      {showAuthModal && (
         <Modal onClose={() => setShowAuthModal(false)}>
          <div className="max-w-md mx-auto">
            <div className="flex border-b border-gray-800 mb-6">
              <button className={`flex-1 py-4 font-semibold ${activeAuthTab === "login" ? "text-red-500 border-b-2 border-red-500" : "text-gray-500"}`} onClick={() => setActiveAuthTab("login")}>Giriş Yap</button>
              <button className={`flex-1 py-4 font-semibold ${activeAuthTab === "register" ? "text-red-500 border-b-2 border-red-500" : "text-gray-500"}`} onClick={() => setActiveAuthTab("register")}>Kayıt Ol</button>
            </div>
            {activeAuthTab === "login" ? (
              <form onSubmit={(e) => handleSignInWithEmail(e, true)} className="space-y-4">
                <button type="button" className="w-full py-3 bg-white text-gray-900 rounded-xl flex items-center justify-center gap-3" onClick={handleGoogleSignIn}><img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" className="w-5 h-5"/>Google ile Giriş Yap</button>
                <input type="email" name="email" placeholder="E-posta" className="w-full px-4 py-3 bg-gray-800 rounded-xl" required />
                <input type="password" name="password" placeholder="Şifre" className="w-full px-4 py-3 bg-gray-800 rounded-xl" required />
                <button type="submit" className="w-full py-3 bg-red-600 rounded-xl">Giriş Yap</button>
              </form>
            ) : (
               <form onSubmit={(e) => handleSignInWithEmail(e, false)} className="space-y-4">
                 <button type="button" className="w-full py-3 bg-white text-gray-900 rounded-xl flex items-center justify-center gap-3" onClick={handleGoogleSignIn}><img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" className="w-5 h-5"/>Google ile Kayıt Ol</button>
                 <input type="email" name="email" placeholder="E-posta" className="w-full px-4 py-3 bg-gray-800 rounded-xl" required />
                 <input type="password" name="password" placeholder="Şifre" className="w-full px-4 py-3 bg-gray-800 rounded-xl" required />
                 <button type="submit" className="w-full py-3 bg-red-600 rounded-xl">Hesap Oluştur</button>
              </form>
            )}
          </div>
        </Modal>
      )}

       {showWatchlistModal && (
        <Modal onClose={() => setShowWatchlistModal(false)}>
          <h2 className="text-3xl font-bold text-center mb-6">İzleme Listem</h2>
          <div className="max-h-[500px] overflow-y-auto space-y-3">
            {watchlist.length > 0 ? watchlist.map((movie) => (
              <div key={movie.id} className="flex items-center gap-4 p-3 bg-gray-800 rounded-xl">
                <img src={movie.poster} alt={movie.title} className="w-16 h-24 object-cover rounded-lg"/>
                <div className="flex-1">
                  <h3 className="font-bold">{movie.title}</h3>
                  <p className="text-sm text-gray-400">{movie.year}</p>
                </div>
                <button onClick={() => toggleWatchlist(movie)} className="px-3 py-1 bg-red-600 text-xs rounded-md">Kaldır</button>
              </div>
            )) : <p className="text-center text-gray-500 py-10">Listeniz boş.</p>}
          </div>
        </Modal>
      )}

    </div>
  );
}

