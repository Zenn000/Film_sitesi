"use client";

import { useState, useEffect } from 'react';
import { 
  FiMessageSquare, FiTrash2, FiSearch, FiFilter, 
  FiCalendar, FiFilm, FiAlertCircle, FiCheck, FiUser, FiX
} from 'react-icons/fi';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

// Firebase yapılandırması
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

// Modal Bileşeni
function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

// Ana Bileşen
export default function AdminCommentManagement() {
  const [comments, setComments] = useState([]);
  const [movies, setMovies] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFilm, setFilterFilm] = useState('');
  const [selectedComment, setSelectedComment] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    thisWeek: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Filmleri yükle
      const moviesSnapshot = await getDocs(collection(db, "movies"));
      const moviesMap = {};
      moviesSnapshot.forEach(doc => {
        moviesMap[doc.id] = { id: doc.id, ...doc.data() };
      });
      setMovies(moviesMap);

      // Yorumları yükle
      const commentsQuery = query(collection(db, "comments"), orderBy("tarih", "desc"));
      const commentsSnapshot = await getDocs(commentsQuery);
      const commentsList = commentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setComments(commentsList);
      calculateStats(commentsList);
      
    } catch (error) {
      console.error("Veri yükleme hatası:", error);
      alert("Veriler yüklenirken bir hata oluştu!");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (commentsList) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todayCount = commentsList.filter(c => {
      const commentDate = c.tarih?.toDate ? c.tarih.toDate() : new Date(c.tarih);
      return commentDate >= today;
    }).length;

    const weekCount = commentsList.filter(c => {
      const commentDate = c.tarih?.toDate ? c.tarih.toDate() : new Date(c.tarih);
      return commentDate >= weekAgo;
    }).length;

    setStats({
      total: commentsList.length,
      today: todayCount,
      thisWeek: weekCount
    });
  };

  const handleDeleteComment = async () => {
    if (!selectedComment) return;
    
    try {
      setDeleteLoading(true);
      await deleteDoc(doc(db, "comments", selectedComment.id));
      
      const newComments = comments.filter(c => c.id !== selectedComment.id);
      setComments(newComments);
      calculateStats(newComments);
      
      setShowDeleteModal(false);
      setSelectedComment(null);
      
      alert("Yorum başarıyla silindi!");
    } catch (error) {
      console.error("Silme hatası:", error);
      alert("Yorum silinirken bir hata oluştu!");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredComments = comments.filter(comment => {
    const matchesSearch = 
      comment.kullaniciAdi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comment.yorum?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilm = !filterFilm || comment.filmId === filterFilm;
    
    return matchesSearch && matchesFilm;
  });

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Bilinmiyor';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="p-4 sm:p-6">
      {/* İstatistik Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Yorum</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.total}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <FiMessageSquare className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Bugün</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.today}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <FiCalendar className="text-green-600 dark:text-green-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Bu Hafta</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.thisWeek}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
              <FiCheck className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filtreler */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Kullanıcı adı veya yorum içeriğinde ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={filterFilm}
              onChange={(e) => setFilterFilm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white appearance-none"
            >
              <option value="">Tüm Filmler</option>
              {Object.values(movies).map(movie => (
                <option key={movie.id} value={movie.id}>
                  {movie.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Yorumlar Listesi */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Yorumlar ({filteredComments.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Yükleniyor...</p>
          </div>
        ) : filteredComments.length === 0 ? (
          <div className="p-12 text-center">
            <FiMessageSquare className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 dark:text-gray-400">Yorum bulunamadı</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredComments.map(comment => (
              <div 
                key={comment.id}
                className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center flex-shrink-0">
                        <FiUser className="text-white" size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {comment.kullaniciAdi || 'Anonim'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(comment.tarih)}
                        </p>
                      </div>
                    </div>

                    <div className="mb-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                        <FiFilm size={14} />
                        {movies[comment.filmId]?.title || 'Bilinmeyen Film'}
                      </span>
                    </div>

                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {comment.yorum}
                    </p>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => {
                        setSelectedComment(comment);
                        setShowDeleteModal(true);
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Yorumu Sil"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Silme Onay Modalı */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
              <FiAlertCircle className="text-red-600 dark:text-red-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Yorumu Sil
            </h3>
          </div>

          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Bu yorumu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </p>

          {selectedComment && (
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-6">
              <p className="font-semibold text-gray-900 dark:text-white mb-2">
                {selectedComment.kullaniciAdi}
              </p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                {selectedComment.yorum}
              </p>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedComment(null);
              }}
              disabled={deleteLoading}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              İptal
            </button>
            <button
              onClick={handleDeleteComment}
              disabled={deleteLoading}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {deleteLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Siliniyor...
                </>
              ) : (
                <>
                  <FiTrash2 size={16} />
                  Sil
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}