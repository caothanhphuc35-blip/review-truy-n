import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../components/AuthProvider';
import { Star } from 'lucide-react';

export const Compose: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    storyName: '',
    content: '',
    rating: 5,
  });

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold mb-4">Bạn chưa đăng nhập</h2>
        <p className="text-slate-500 mb-6">Vui lòng đăng nhập để viết review</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.storyName || !form.content) return;
    
    setLoading(true);
    try {
      const newReviewRef = doc(collection(db, 'reviews'));
      const now = Date.now();
      await setDoc(newReviewRef, {
        title: form.title,
        storyName: form.storyName,
        content: form.content,
        rating: form.rating,
        authorId: user.uid,
        authorName: user.displayName || 'Vô danh',
        authorPhoto: user.photoURL || '',
        createdAt: now,
        updatedAt: now,
      });
      navigate(`/review/${newReviewRef.id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900 mb-6 uppercase tracking-wider">Viết Review Mới</h1>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Tên truyện</label>
              <input 
                type="text"
                required
                value={form.storyName}
                onChange={e => setForm({...form, storyName: e.target.value})}
                className="w-full px-3 py-2 text-[13px] rounded bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                placeholder="Nhập tên truyện..."
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Tiêu đề bài viết</label>
              <input 
                type="text"
                required
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                className="w-full px-3 py-2 text-[13px] rounded bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                placeholder="Tiêu đề ấn tượng..."
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Đánh giá sao</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({...form, rating: star})}
                    className="p-1 focus:outline-none"
                  >
                    <Star 
                      className={`w-6 h-6 ${form.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Nội dung Review</label>
              <textarea 
                required
                rows={10}
                value={form.content}
                onChange={e => setForm({...form, content: e.target.value})}
                className="w-full px-3 py-2 text-[13px] rounded bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition resize-y leading-relaxed"
                placeholder="Chia sẻ cảm nhận của bạn về truyện này..."
              ></textarea>
            </div>

            <div className="pt-2 flex justify-end">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded font-semibold text-[13px] transition"
              >
                {loading ? 'Đang đăng...' : 'Đăng Review'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
