"use client";

import { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { 
  Film, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Pencil,
  Trash2,
  Plus,
  X,
  Search,
  Calendar,
  User,
  Star,
  Image as ImageIcon
} from "lucide-react";

const firebaseConfig = {
  apiKey: "AIzaSyAF-eSQlw6WnoACHPnanqFGw0ZUQvOkWUw",
  authDomain: "film-puanlama-sitesi.firebaseapp.com",
  projectId: "film-puanlama-sitesi",
  storageBucket: "film-puanlama-sitesi.firebasestorage.app",
  messagingSenderId: "921254939657",
  appId: "1:921254939657:web:9f453d4852ad6183f4bcd8",
  measurementId: "G-PWGJ889RWH"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function FilmYonetimPage() {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");
  const [poster, setPoster] = useState("");
  const [director, setDirector] = useState("");
  const [genre, setGenre] = useState("");
  const [actors, setActors] = useState("");
  const [sliderImage, setSliderImage] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [allMovies, setAllMovies] = useState([]);
  const [isLoadingMovies, setIsLoadingMovies] = useState(true);
  const [activeTab, setActiveTab] = useState('list');
  const [formMode, setFormMode] = useState('add');
  const [currentMovieId, setCurrentMovieId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [movieToDelete, setMovieToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setIsLoadingMovies(true);
    const unsubscribe = onSnapshot(collection(db, "movies"), (snapshot) => {
      const moviesData = [];
      snapshot.forEach((doc) => {
        moviesData.push({ id: doc.id, ...doc.data() });
      });
      const sortedMovies = moviesData.sort((a, b) => (a.year > b.year ? -1 : 1));
      setAllMovies(sortedMovies);
      setIsLoadingMovies(false);
    });

    return () => unsubscribe();
  }, []);

  const clearForm = () => {
    setTitle("");
    setYear("");
    setDescription("");
    setPoster("");
    setDirector("");
    setGenre("");
    setActors("");
    setSliderImage("");
    setFormMode('add');
    setCurrentMovieId(null);
    setError(null);
    setSuccess(null);
  };

  const openAddForm = () => {
    clearForm();
    setActiveTab('form');
  };

  const handleEditClick = (movie) => {
    setFormMode('edit');
    setCurrentMovieId(movie.id);
    setTitle(movie.title);
    setYear(movie.year);
    setDescription(movie.description);
    setPoster(movie.poster);
    setSliderImage(movie.sliderImage || "");
    setDirector(movie.director);
    setGenre(Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre);
    setActors(Array.isArray(movie.actors) ? movie.actors.join(', ') : movie.actors);
    setActiveTab('form');
  };

  const openDeleteModal = (movie) => {
    setMovieToDelete(movie);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!movieToDelete) return;
    setIsLoading(true);
    try {
      await deleteDoc(doc(db, "movies", movieToDelete.id));
      setSuccess("Film başarıyla silindi.");
    } catch (err) {
      console.error("Silme hatası:", err);
      setError(`Film silinirken bir hata oluştu: ${err.message}`);
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
      setMovieToDelete(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    if (!title || !year || !poster || !description || !director || !genre || !actors) {
      setError("Lütfen tüm zorunlu alanları doldurun.");
      setIsLoading(false);
      return;
    }

    const genreArray = genre.split(',').map(item => item.trim()).filter(Boolean);
    const actorsArray = actors.split(',').map(item => item.trim()).filter(Boolean);

    const movieData = {
      title,
      year,
      description,
      poster,
      director,
      genre: genreArray,
      actors: actorsArray,
      sliderImage: sliderImage || null,
    };

    try {
      if (formMode === 'add') {
        const newMovie = {
          ...movieData,
          rating: 0,
          voteCount: 0,
          ratings: [],
          createdAt: serverTimestamp()
        };
        await addDoc(collection(db, "movies"), newMovie);
        setSuccess(`Film başarıyla eklendi!`);
        clearForm();
        setActiveTab('list');
      } else {
        if (!currentMovieId) {
          throw new Error("Güncellenecek film ID'si bulunamadı.");
        }
        const movieRef = doc(db, "movies", currentMovieId);
        await updateDoc(movieRef, movieData);
        setSuccess(`Film başarıyla güncellendi!`);
        clearForm();
        setActiveTab('list');
      }
    } catch (err) {
      console.error("Firebase hata:", err);
      setError(`Bir hata oluştu: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMovies = allMovies.filter(movie => 
    movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    movie.director.toLowerCase().includes(searchQuery.toLowerCase()) ||
    movie.year.toString().includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-blue-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Film className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                Film Yönetim Paneli
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Filmlerinizi ekleyin, düzenleyin ve yönetin</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-lg p-2 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <button
              onClick={() => {
                clearForm();
                setActiveTab('list');
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 font-semibold rounded-xl transition-all duration-300 ${
                activeTab === 'list'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/50'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
              }`}
            >
              <Film className="w-5 h-5" />
              <span>Filmler</span>
              <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{allMovies.length}</span>
            </button>
            <button
              onClick={openAddForm}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 font-semibold rounded-xl transition-all duration-300 ${
                activeTab === 'form'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/50'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
              }`}
            >
              {formMode === 'add' ? <Plus className="w-5 h-5" /> : <Pencil className="w-5 h-5" />}
              <span>{formMode === 'add' ? 'Yeni Film' : 'Düzenle'}</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        {(success || error) && (
          <div className="mb-6 space-y-3">
            {success && (
              <div className="flex items-center justify-between gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border border-green-200 dark:border-green-700 rounded-2xl shadow-lg backdrop-blur-sm animate-in slide-in-from-top duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-green-800 dark:text-green-200 font-medium">{success}</span>
                </div>
                <button onClick={() => setSuccess(null)} className="p-2 rounded-xl hover:bg-green-200 dark:hover:bg-green-800 transition-colors">
                  <X className="w-4 h-4 text-green-600 dark:text-green-300" />
                </button>
              </div>
            )}
            {error && (
              <div className="flex items-center justify-between gap-3 p-4 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/30 dark:to-rose-900/30 border border-red-200 dark:border-red-700 rounded-2xl shadow-lg backdrop-blur-sm animate-in slide-in-from-top duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-red-800 dark:text-red-200 font-medium">{error}</span>
                </div>
                <button onClick={() => setError(null)} className="p-2 rounded-xl hover:bg-red-200 dark:hover:bg-red-800 transition-colors">
                  <X className="w-4 h-4 text-red-600 dark:text-red-300" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* List View */}
        <div className={activeTab === 'list' ? 'block' : 'hidden'}>
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Film adı, yönetmen veya yıl ile ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-lg text-gray-900 dark:text-white placeholder-gray-400"
              />
            </div>
          </div>

          {isLoadingMovies ? (
            <div className="flex flex-col justify-center items-center h-96 bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50">
              <Loader2 className="w-16 h-16 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Filmler yükleniyor...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMovies.map((movie) => (
                <div key={movie.id} className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50 overflow-hidden hover:-translate-y-1">
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                    <img 
                      src={movie.poster} 
                      alt={movie.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/400x600/3b82f6/ffffff?text=' + encodeURIComponent(movie.title);
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        onClick={() => handleEditClick(movie)}
                        className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg transition-all hover:scale-110"
                        title="Düzenle"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openDeleteModal(movie)}
                        className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg transition-all hover:scale-110"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500 rounded-xl shadow-lg">
                        <Star className="w-4 h-4 fill-white text-white" />
                        <span className="text-white font-bold text-sm">{movie.rating?.toFixed(1) || '0.0'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">{movie.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        <span>{movie.year}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        <span className="line-clamp-1">{movie.director}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(movie.genre) ? movie.genre : [movie.genre]).slice(0, 3).map((g, idx) => (
                        <span key={idx} className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-medium">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form View */}
        <div className={activeTab === 'form' ? 'block' : 'hidden'}>
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg shadow-2xl rounded-2xl p-8 border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
              <div className={`w-14 h-14 flex-shrink-0 rounded-2xl flex items-center justify-center shadow-lg ${
                formMode === 'add' 
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-600' 
                  : 'bg-gradient-to-br from-yellow-500 to-orange-600'
              }`}>
                {formMode === 'add' ? <Plus className="w-7 h-7 text-white" /> : <Pencil className="w-7 h-7 text-white" />}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formMode === 'add' ? 'Yeni Film Ekle' : `Düzenle: ${title}`}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  {formMode === 'add' ? 'Veritabanına yeni bir film kaydı oluşturun' : 'Mevcut film kaydını güncelleyin'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <Film className="w-4 h-4" />
                      Film Başlığı <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                      placeholder="Örn: The Matrix" 
                      required 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        <Calendar className="w-4 h-4" />
                        Yıl <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="number" 
                        value={year} 
                        onChange={(e) => setYear(e.target.value)} 
                        className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                        placeholder="1999" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        <User className="w-4 h-4" />
                        Yönetmen <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        value={director} 
                        onChange={(e) => setDirector(e.target.value)} 
                        className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                        placeholder="Yönetmen adı" 
                        required 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <Film className="w-4 h-4" />
                      Tür (Virgülle ayırın) <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={genre} 
                      onChange={(e) => setGenre(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                      placeholder="Bilim Kurgu, Aksiyon" 
                      required 
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <User className="w-4 h-4" />
                      Oyuncular (Virgülle ayırın) <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={actors} 
                      onChange={(e) => setActors(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                      placeholder="Keanu Reeves, Laurence Fishburne" 
                      required 
                    />
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <ImageIcon className="w-4 h-4" />
                      Poster URL <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="url" 
                      value={poster} 
                      onChange={(e) => setPoster(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                      placeholder="https://..." 
                      required 
                    />
                    {poster && (
                      <div className="mt-3">
                        <img 
                          src={poster} 
                          alt="Poster Önizleme" 
                          className="w-32 h-48 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-lg"
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <ImageIcon className="w-4 h-4" />
                      Slider Görseli URL <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="url" 
                      value={sliderImage} 
                      onChange={(e) => setSliderImage(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm" 
                      placeholder="Geniş yatay görsel (16:9) için URL"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <Film className="w-4 h-4" />
                      Açıklama <span className="text-red-500">*</span>
                    </label>
                    <textarea 
                      rows={8}
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm resize-none" 
                      placeholder="Filmin kısa bir özeti..." 
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    clearForm();
                    setActiveTab('list');
                  }}
                  disabled={isLoading}
                  className="px-6 py-3.5 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all font-semibold shadow-lg disabled:opacity-50"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-8 py-3.5 rounded-xl text-white transition-all font-semibold flex items-center justify-center gap-2 min-w-[200px] shadow-lg disabled:opacity-50 ${
                    formMode === 'add'
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'
                      : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {formMode === 'add' ? <Plus className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      <span>{formMode === 'add' ? 'Filmi Kaydet' : 'Değişiklikleri Kaydet'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && movieToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4 border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-200">
              <div className="flex justify-center flex-col items-center text-center">
                <div className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl mb-6 shadow-lg shadow-red-500/50">
                  <Trash2 className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Filmi Silmek İstediğinize Emin misiniz?</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  <strong className="text-gray-900 dark:text-white">"{movieToDelete.title}"</strong> filmini silmek üzeresiniz.
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                  Bu işlem geri alınamaz ve tüm veriler kalıcı olarak silinecektir.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setMovieToDelete(null);
                  }}
                  disabled={isLoading}
                  className="px-6 py-3.5 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all font-semibold shadow-lg disabled:opacity-50"
                >
                  İptal
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isLoading}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 transition-all font-semibold flex items-center justify-center gap-2 shadow-lg shadow-red-500/50 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Trash2 className="w-5 h-5" />
                      <span>Evet, Sil</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}