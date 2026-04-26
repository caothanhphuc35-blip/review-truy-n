import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useAuth } from '../components/AuthProvider';

export const Home: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReviews(data);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'reviews'));

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-8 bg-slate-50 h-full">
        <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-[1px] overflow-hidden h-full">
      <div className="bg-slate-50 overflow-y-auto p-4 md:p-6 w-full h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-bold text-slate-900">Đang thịnh hành</h2>
          <div className="flex gap-2">
            <span className="text-[10px] px-2 py-1 rounded bg-blue-600 text-white font-semibold flex items-center">Mới nhất</span>
            <span className="text-[10px] px-2 py-1 rounded bg-slate-100 font-semibold flex items-center">Nhiều thảo luận</span>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg border border-slate-200">
            <p className="text-slate-500 mb-2">Chưa có review nào trên diễn đàn.</p>
            {user && (
              <Link to="/compose" className="text-blue-600 font-medium hover:underline text-[13px]">
                Trở thành người đầu tiên viết review!
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {reviews.map(review => (
              <div key={review.id} className="bg-white border border-slate-200 rounded-lg p-4 transition hover:transform hover:-translate-y-[1px] shadow-sm">
                <div className="flex gap-3 mb-2.5 items-center">
                  <img 
                    src={review.authorPhoto || `https://ui-avatars.com/api/?name=${review.authorName}`} 
                    className="w-[36px] h-[36px] rounded-full bg-slate-200 border border-slate-100" 
                    alt="" 
                  />
                  <div>
                    <div className="font-bold text-slate-900 text-[13px]">
                      {review.authorName} <span className="font-normal text-slate-500 text-[11px] ml-1">• {formatDistanceToNow(review.createdAt, { addSuffix: true, locale: vi })}</span>
                    </div>
                    <div className="text-[10px] px-1.5 py-0.5 rounded bg-green-100 text-green-800 inline-block font-semibold mt-0.5">Thành viên</div>
                  </div>
                </div>
                
                <Link to={`/review/${review.id}`} className="flex gap-4 group">
                  <div className="w-[60px] h-[84px] shrink-0 rounded-[4px] bg-gradient-to-br from-slate-700 to-slate-500 object-cover flex items-center justify-center text-white/50 font-bold group-hover:from-slate-600 group-hover:to-slate-400 transition shadow-inner">
                    {review.storyName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[14px] font-bold mb-1 group-hover:text-blue-600 transition truncate">{review.title}</h3>
                    <div className="text-amber-500 font-bold mb-2 text-[13px] tracking-widest">
                       {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <span className="font-semibold text-amber-500 ml-1 tracking-normal">{review.rating}.0</span>
                    </div>
                    <p className="text-slate-600 line-clamp-2 text-[13px] leading-relaxed">
                      {review.content}
                    </p>
                  </div>
                </Link>

                <div className="flex gap-4 text-[11px] text-slate-500 pt-2 mt-3 border-t border-slate-100">
                  <span>Truyện: <span className="font-medium text-slate-700">{review.storyName}</span></span>
                  <span>10 lượt xem</span>
                  <span>0 bình luận</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className="bg-white overflow-y-auto p-4 hidden lg:block h-full">
        <h4 className="font-bold mb-3 uppercase text-[11px] text-slate-500 tracking-wider">Bảng xếp hạng Reviewer</h4>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5 py-2 border-b border-slate-50">
            <span className="text-[16px] font-extrabold text-amber-500 w-[24px]">01</span>
            <div className="w-[28px] h-[28px] rounded-full bg-slate-200"></div>
            <div className="flex-1">
              <div className="font-semibold text-[13px]">LinhChi98</div>
              <div className="text-[10px] text-slate-500">452 reviews</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 py-2 border-b border-slate-50">
            <span className="text-[16px] font-extrabold text-slate-400 w-[24px]">02</span>
            <div className="w-[28px] h-[28px] rounded-full bg-indigo-400"></div>
            <div className="flex-1">
              <div className="font-semibold text-[13px]">BachCongTu</div>
              <div className="text-[10px] text-slate-500">310 reviews</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 py-2 border-b border-slate-50">
            <span className="text-[16px] font-extrabold text-amber-700 w-[24px]">03</span>
            <div className="w-[28px] h-[28px] rounded-full bg-teal-400"></div>
            <div className="flex-1">
              <div className="font-semibold text-[13px]">TieuDaoTu</div>
              <div className="text-[10px] text-slate-500">285 reviews</div>
            </div>
          </div>
        </div>

        <h4 className="font-bold mt-6 mb-3 uppercase text-[11px] text-slate-500 tracking-wider">Thẻ phổ biến</h4>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold font-medium">#Tu_Tiên</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold font-medium">#Ngược_Tâm</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold font-medium">#Hệ_Thống</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold font-medium">#Xuyên_Không</span>
        </div>

        <div className="mt-6 p-3 bg-slate-50 rounded-lg">
          <h5 className="font-bold mb-1 text-[13px]">Bạn chưa đăng review?</h5>
          <p className="text-[11px] text-slate-500 mb-2">Chia sẻ cảm nhận của bạn về tác phẩm vừa đọc để nhận huy hiệu.</p>
          {user ? (
             <Link to="/compose" className="text-[11px] font-bold text-blue-600 hover:underline">Viết ngay →</Link>
          ) : (
             <span className="text-[11px] font-bold text-slate-400">Đăng nhập để viết</span>
          )}
        </div>
      </aside>
    </div>
  );
};
