import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, orderBy, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Star, Heart, ArrowLeft, MoreHorizontal, Send } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';

export const ReviewDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [review, setReview] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [likes, setLikes] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    let unsubcribeReview: any;
    
    const fetchReview = async () => {
      try {
        const ref = doc(db, 'reviews', id);
        const docSnap = await getDoc(ref);
        if (docSnap.exists()) {
          setReview({ id: docSnap.id, ...docSnap.data() });
        } else {
          setReview(null);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `reviews/${id}`);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReview();
    
    const qComments = query(collection(db, 'reviews', id, 'comments'), orderBy('createdAt', 'desc'));
    const unsubComments = onSnapshot(qComments, (snapshot) => {
      setComments(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, error => handleFirestoreError(error, OperationType.GET, `reviews/${id}/comments`));
    
    // We don't order likes usually, just get all of them
    const qLikes = collection(db, 'reviews', id, 'likes');
    const unsubLikes = onSnapshot(qLikes, (snapshot) => {
      setLikes(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, error => handleFirestoreError(error, OperationType.GET, `reviews/${id}/likes`));

    return () => {
      unsubComments();
      unsubLikes();
    };
  }, [id]);

  const handleLike = async () => {
    if (!user || !id) return;
    const likeRef = doc(db, 'reviews', id, 'likes', user.uid);
    const hasLiked = likes.some(l => l.id === user.uid);
    try {
      if (hasLiked) {
        await deleteDoc(likeRef);
      } else {
        await setDoc(likeRef, { createdAt: Date.now() });
      }
    } catch (e) {
      handleFirestoreError(e, hasLiked ? OperationType.DELETE : OperationType.CREATE, `reviews/${id}/likes/${user.uid}`);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id || !commentText.trim()) return;
    
    setSubmittingComment(true);
    try {
      const commentRef = doc(collection(db, 'reviews', id, 'comments'));
      await setDoc(commentRef, {
        reviewId: id,
        content: commentText.trim(),
        authorId: user.uid,
        authorName: user.displayName || 'Vô danh',
        authorPhoto: user.photoURL || '',
        createdAt: Date.now(),
      });
      setCommentText('');
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `reviews/${id}/comments`);
    } finally {
      setSubmittingComment(false);
    }
  };
  
  const handleDeleteReview = async () => {
    if (!user || !id || review?.authorId !== user.uid) return;
    if (confirm('Bạn có chắc chắn muốn xóa bài review này?')) {
      try {
        await deleteDoc(doc(db, 'reviews', id));
        navigate('/');
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `reviews/${id}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8 bg-slate-50 h-full">
        <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="text-center p-8 bg-slate-50 h-full">
        <h1 className="text-xl font-bold text-slate-800">Không tìm thấy bài review</h1>
        <Link to="/" className="text-blue-600 mt-4 inline-block hover:underline">Quay về trang chủ</Link>
      </div>
    );
  }

  const hasLiked = user ? likes.some(l => l.id === user.uid) : false;

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition font-medium text-[13px]">
          <ArrowLeft className="w-4 h-4" />
          Quay về
        </Link>
        
        <article className="bg-white rounded-lg p-6 border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <img 
                src={review.authorPhoto || `https://ui-avatars.com/api/?name=${review.authorName}`} 
                alt={review.authorName} 
                className="w-10 h-10 rounded-full border border-slate-200"
              />
              <div>
                <div className="font-bold text-[14px] text-slate-900">{review.authorName}</div>
                <div className="text-[11px] text-slate-500">
                  {formatDistanceToNow(review.createdAt, { addSuffix: true, locale: vi })}
                </div>
              </div>
            </div>
            
            {user && user.uid === review.authorId && (
              <button 
                onClick={handleDeleteReview}
                className="text-[11px] font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded uppercase tracking-wider transition"
              >
                Xóa bài
              </button>
            )}
          </div>

          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold uppercase tracking-widest border border-blue-100">
                Truyện: {review.storyName}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-3 leading-tight">
              {review.title}
            </h1>
            <div className="text-amber-500 font-bold mb-5 tracking-widest">
                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <span className="font-semibold text-amber-500 ml-1 tracking-normal">{review.rating}.0</span>
            </div>
            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap text-[13px]">
              {review.content}
            </div>
          </div>

          <div className="flex items-center gap-6 pt-4 border-t border-slate-100">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-2 font-bold transition ${hasLiked ? 'text-red-500' : 'text-slate-500 hover:text-red-500'}`}
            >
              <Heart className={`w-4 h-4 ${hasLiked ? 'fill-current' : ''}`} />
              <span>{likes.length > 0 ? likes.length : 'Thích'}</span>
            </button>
          </div>
        </article>

        {/* Bình luận */}
        <div className="bg-white rounded-lg p-6 border border-slate-200">
          <h3 className="text-[14px] font-bold text-slate-900 mb-4 uppercase tracking-wider">
            Bình luận ({comments.length})
          </h3>
          
          {user ? (
            <form onSubmit={handleComment} className="flex gap-3 mb-6">
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                alt="" 
                className="w-8 h-8 rounded-full flex-shrink-0 border border-slate-200 mt-1"
              />
              <div className="flex-1 relative">
                <input
                  type="text"
                  required
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Viết bình luận..."
                  className="w-full pl-3 pr-10 py-2.5 bg-slate-50 rounded border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none transition text-[13px]"
                />
                <button 
                  type="submit" 
                  disabled={submittingComment || !commentText.trim()}
                  className="absolute right-1.5 top-1.5 p-1 text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 rounded transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-slate-50 rounded p-4 text-center mb-6 border border-slate-100">
              <p className="text-slate-500 text-[13px]">Bạn cần đăng nhập để bình luận</p>
            </div>
          )}

          <div className="space-y-5">
            {comments.map(comment => (
              <div key={comment.id} className="flex gap-3 group">
                <img 
                  src={comment.authorPhoto || `https://ui-avatars.com/api/?name=${comment.authorName}`} 
                  alt="" 
                  className="w-8 h-8 rounded-full border border-slate-200"
                />
                <div className="flex-1">
                  <div className="bg-slate-50 rounded rounded-tl-none p-3 border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[13px] text-slate-900">{comment.authorName}</span>
                      {user?.uid === comment.authorId && (
                        <button 
                          onClick={async () => {
                            if (confirm('Xóa bình luận này?')) {
                              try {
                                await deleteDoc(doc(db, 'reviews', id, 'comments', comment.id));
                              } catch(e) {
                                handleFirestoreError(e, OperationType.DELETE, `reviews/${id}/comments/${comment.id}`);
                              }
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 text-[11px] font-bold text-red-500 hover:underline transition uppercase"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                    <p className="text-slate-700 text-[13px] leading-relaxed">{comment.content}</p>
                  </div>
                  <div className="px-1 mt-1 text-[11px] text-slate-400 font-medium">
                    {formatDistanceToNow(comment.createdAt, { addSuffix: true, locale: vi })}
                  </div>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-center text-slate-500 py-4 text-[13px]">Chưa có bình luận nào.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
