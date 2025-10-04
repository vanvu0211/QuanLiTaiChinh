import { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { Receipt, Plus, Edit2, Trash2, Calendar, DollarSign, FileText, Tag, TrendingUp, TrendingDown } from 'lucide-react';

const API_URL = 'https://personalfinance.tryasp.net/api';

// Hàm định dạng số tiền sang VNĐ (cho hiển thị trong bảng và thống kê)
const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '';
  return amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' VNĐ';
};

// Hàm định dạng số tiền cho ô nhập (không có VNĐ)
const formatInputCurrency = (amount) => {
  if (!amount && amount !== 0) return '';
  return amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Hàm chuyển đổi chuỗi định dạng về số
const parseCurrency = (value) => {
  if (!value) return 0;
  // Loại bỏ dấu chấm và " VNĐ" (nếu có) để lấy giá trị số
  return parseFloat(value.replace(/\./g, '').replace(' VNĐ', '')) || 0;
};

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ id: 0, date: dayjs().format('YYYY-MM-DD'), amount: 0, description: '', categoryId: 0 });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // tất cả, thu nhập, chi tiêu
  const [amountDisplay, setAmountDisplay] = useState(''); // State để hiển thị số tiền định dạng

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  useEffect(() => {
    // Cập nhật giá trị hiển thị khi form.amount thay đổi
    setAmountDisplay(formatInputCurrency(form.amount));
  }, [form.amount]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/transactions`);
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value;
    const numericValue = parseCurrency(rawValue);
    setForm({ ...form, amount: numericValue });
    setAmountDisplay(rawValue); // Giữ giá trị người dùng nhập để hiển thị
  };

  const handleAmountBlur = () => {
    // Khi mất focus, định dạng lại giá trị
    setAmountDisplay(formatInputCurrency(form.amount));
  };

  const handleAmountKeyDown = (e) => {
    // Cho phép các phím số (0-9), Backspace, Delete, ArrowLeft, ArrowRight, Tab, Enter
    const allowedKeys = [
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
      'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'
    ];
    if (!allowedKeys.includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, categoryId: parseInt(form.categoryId) };
      if (editing) {
        await axios.put(`${API_URL}/transactions/${form.id}`, payload);
      } else {
        await axios.post(`${API_URL}/transactions`, payload);
      }
      fetchTransactions();
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (tx) => {
    setForm({ ...tx, date: dayjs(tx.date).format('YYYY-MM-DD'), categoryId: tx.category?.id || 0 });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa giao dịch này không?')) return;
    try {
      await axios.delete(`${API_URL}/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({ id: 0, date: dayjs().format('YYYY-MM-DD'), amount: 0, description: '', categoryId: 0 });
    setAmountDisplay('');
    setEditing(false);
  };

  const filteredTransactions = transactions.filter(tx => {
    if (filter === 'income') return tx.category?.isIncome;
    if (filter === 'expense') return !tx.category?.isIncome;
    return true;
  });

  const totalIncome = transactions.filter(t => t.category?.isIncome).reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => !t.category?.isIncome).reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Tiêu đề */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Giao dịch</h1>
          <p className="text-slate-500 mt-1">Quản lý thu nhập và chi tiêu của bạn</p>
        </div>
        
        {/* Thống kê tổng quan */}
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-emerald-50 rounded-lg">
            <p className="text-xs text-emerald-600 font-medium">Thu nhập</p>
            <p className="text-lg font-bold text-emerald-700">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="px-4 py-2 bg-rose-50 rounded-lg">
            <p className="text-xs text-rose-600 font-medium">Chi tiêu</p>
            <p className="text-lg font-bold text-rose-700">{formatCurrency(totalExpense)}</p>
          </div>
        </div>
      </div>

      {/* Thẻ biểu mẫu */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center gap-2">
            {editing ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            <h2 className="text-lg font-bold">{editing ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}</h2>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Ngày */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Ngày
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
            </div>

            {/* Số tiền */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1" />
                Số tiền
              </label>
              <input
                type="text"
                placeholder="0"
                value={amountDisplay}
                onChange={handleAmountChange}
                onBlur={handleAmountBlur}
                onKeyDown={handleAmountKeyDown}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Danh mục */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                Danh mục
              </label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              >
                <option value="">Chọn danh mục</option>
                <optgroup label="Thu nhập">
                  {categories.filter(c => c.isIncome).map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </optgroup>
                <optgroup label="Chi tiêu">
                  {categories.filter(c => !c.isIncome).map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Mô tả */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <FileText className="w-4 h-4 inline mr-1" />
                Mô tả (Không bắt buộc)
              </label>
              <input
                type="text"
                placeholder="Thêm ghi chú..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              type="submit" 
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all"
            >
              {editing ? 'Cập nhật giao dịch' : 'Thêm giao dịch'}
            </button>
            {editing && (
              <button 
                type="button"
                onClick={resetForm} 
                className="px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-colors"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Danh sách giao dịch */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-800">Lịch sử giao dịch</h2>
            
            {/* Nút lọc */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'all' 
                    ? 'bg-blue-500 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({transactions.length})
              </button>
              <button
                onClick={() => setFilter('income')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'income' 
                    ? 'bg-emerald-500 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Thu nhập ({transactions.filter(t => t.category?.isIncome).length})
              </button>
              <button
                onClick={() => setFilter('expense')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  filter === 'expense' 
                    ? 'bg-rose-500 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Chi tiêu ({transactions.filter(t => !t.category?.isIncome).length})
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 mt-4">Đang tải giao dịch...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">Không tìm thấy giao dịch</p>
            <p className="text-sm text-slate-400 mt-1">Thêm giao dịch đầu tiên để bắt đầu</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Ngày</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Danh mục</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Mô tả</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Số tiền</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">
                          {dayjs(tx.date).format('DD MMM, YYYY')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                        tx.category?.isIncome 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-rose-100 text-rose-700'
                      }`}>
                        {tx.category?.isIncome ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {tx.category?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {tx.description || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`text-sm font-bold ${
                        tx.category?.isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {tx.category?.isIncome ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleEdit(tx)} 
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Chỉnh sửa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(tx.id)} 
                          className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transactions;