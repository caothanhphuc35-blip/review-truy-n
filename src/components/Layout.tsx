import React from 'react';
import { useAuth } from './AuthProvider';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, LogOut, PenSquare, LogIn, Search, Home, Clock, TrendingUp, Book, Bookmark } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, signIn, logOut } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-50 text-slate-800 text-[13px] font-sans">
      <header className="h-[56px] bg-white border-b border-slate-200 flex items-center justify-between px-5 shrink-0">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-white font-bold group-hover:bg-blue-700 transition">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[18px] text-blue-600 tracking-tight uppercase">
            REVIEWTRUYEN
          </span>
        </Link>
        
        <div className="hidden md:flex bg-slate-100 rounded-md px-3 py-1.5 w-[320px] text-slate-500 items-center border border-transparent focus-within:border-slate-300 focus-within:bg-white transition">
           <Search className="w-4 h-4 mr-2" />
           <input type="text" placeholder="Tìm kiếm tác phẩm, tác giả hoặc reviewer..." className="bg-transparent outline-none w-full text-[13px]" />
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link 
                to="/compose" 
                className="flex items-center gap-2 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md transition"
              >
                + Đăng Review
              </Link>
              <div className="flex items-center gap-3 border-l border-slate-200 pl-4 ml-2">
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="avatar" 
                  className="w-8 h-8 rounded-full border border-slate-200 cursor-pointer"
                  onClick={logOut}
                  title="Đăng xuất"
                />
              </div>
            </>
          ) : (
            <button 
              onClick={signIn}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-[13px] font-semibold transition"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav className="w-[220px] bg-white border-r border-slate-200 py-4 shrink-0 flex flex-col hidden md:flex overflow-y-auto">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 px-5 pt-4 pb-2 font-medium">Khám phá</div>
          <Link to="/" className={`px-5 py-2 flex items-center gap-2.5 font-medium hover:bg-slate-50 ${isActive('/') ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : 'text-slate-800'}`}>
             <Home className="w-4 h-4" /> Bảng tin
          </Link>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">
             <Clock className="w-4 h-4" /> Mới cập nhật
          </a>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">
             <TrendingUp className="w-4 h-4" /> Xếp hạng tuần
          </a>

          <div className="text-[11px] uppercase tracking-wider text-slate-500 px-5 pt-4 pb-2 font-medium">Thể loại</div>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">Tiên Hiệp</a>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">Ngôn Tình</a>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">Huyền Huyễn</a>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">Trinh Thám</a>

          <div className="text-[11px] uppercase tracking-wider text-slate-500 px-5 pt-4 pb-2 font-medium">Cá nhân</div>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">
             <Book className="w-4 h-4" /> Tủ sách của tôi
          </a>
          <a href="#" className="px-5 py-2 flex items-center gap-2.5 font-medium text-slate-800 hover:bg-slate-50">
             <Bookmark className="w-4 h-4" /> Review đã lưu
          </a>
        </nav>
        
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-200">
          {children}
        </main>
      </div>
    </div>
  );
};
