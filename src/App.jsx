import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Home, Tag, Receipt, Menu, X, TrendingUp } from 'lucide-react';
import Dashboard from './components/Dashboard.jsx';
import Categories from './components/Categories.jsx';
import Transactions from './components/Transactions.jsx';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Tổng quan', icon: Home },
    { path: '/categories', label: 'Danh mục', icon: Tag },
    { path: '/transactions', label: 'Giao dịch', icon: Receipt }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col md:flex-row">
      {/* Thanh bên cho máy tính */}
      <nav className="hidden md:flex w-64 bg-white shadow-xl flex-col border-r border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Ứng dụng Tài chính</h1>
              <p className="text-xs text-slate-500">Quản lý tài chính của bạn</p>
            </div>
          </div>
        </div>
        
        <ul className="flex-1 p-4 space-y-2">
          {navItems.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <Link 
                to={path} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive(path) 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        
        <div className="p-4 border-t border-slate-200">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
            <p className="text-sm font-semibold text-blue-900 mb-1">Cần trợ giúp?</p>
            <p className="text-xs text-blue-700">Xem tài liệu hướng dẫn</p>
          </div>
        </div>
      </nav>

      {/* Thanh đầu trang cho điện thoại */}
      <header className="md:hidden bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          <h1 className="text-xl font-bold">Ứng dụng Tài chính</h1>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Lớp phủ thanh bên cho điện thoại */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Thanh bên cho điện thoại */}
      <nav className={`md:hidden fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Ứng dụng Tài chính</h1>
              <p className="text-xs text-slate-500">Quản lý tài chính của bạn</p>
            </div>
          </div>
        </div>
        
        <ul className="p-4 space-y-2">
          {navItems.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <Link 
                to={path} 
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive(path) 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Nội dung chính */}
      <main className="flex-1 p-4 md:p-8 overflow-auto mb-16 md:mb-0">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/transactions" element={<Transactions />} />
        </Routes>
      </main>

      {/* Thanh điều hướng dưới cùng cho điện thoại */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white shadow-2xl border-t border-slate-200 z-30">
        <div className="flex justify-around p-2">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link 
              key={path}
              to={path} 
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all ${
                isActive(path) 
                  ? 'text-blue-600' 
                  : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default App;