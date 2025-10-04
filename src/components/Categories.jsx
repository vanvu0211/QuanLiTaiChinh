import { useEffect, useState } from 'react';
import axios from 'axios';
import { Tag, Plus, Edit2, Trash2, X, TrendingUp, TrendingDown } from 'lucide-react';

const API_URL = 'https://personalfinance.tryasp.net/api';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ id: 0, name: '', isIncome: false });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`${API_URL}/categories/${form.id}`, form);
      } else {
        await axios.post(`${API_URL}/categories`, form);
      }
      fetchCategories();
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (cat) => {
    setForm(cat);
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa danh mục này không?')) return;
    try {
      await axios.delete(`${API_URL}/categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({ id: 0, name: '', isIncome: false });
    setEditing(false);
  };

  const incomeCategories = categories.filter(c => c.isIncome);
  const expenseCategories = categories.filter(c => !c.isIncome);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Tiêu đề */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Danh mục</h1>
          <p className="text-slate-500 mt-1">Sắp xếp các giao dịch của bạn</p>
        </div>
        <div className="flex gap-2 text-sm">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg">
            <TrendingUp className="w-4 h-4" />
            <span className="font-medium">{incomeCategories.length} Thu nhập</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 rounded-lg">
            <TrendingDown className="w-4 h-4" />
            <span className="font-medium">{expenseCategories.length} Chi tiêu</span>
          </div>
        </div>
      </div>

      {/* Thẻ biểu mẫu */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center gap-2">
            {editing ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            <h2 className="text-lg font-bold">{editing ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h2>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Tên danh mục</label>
            <input
              type="text"
              placeholder="Ví dụ: Lương, Mua sắm, Thuê nhà"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              required
            />
          </div>

          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              id="isIncome"
              checked={form.isIncome}
              onChange={(e) => setForm({ ...form, isIncome: e.target.checked })}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="isIncome" className="text-sm font-medium text-slate-700 cursor-pointer">
              Đây là danh mục thu nhập
            </label>
          </div>

          <div className="flex gap-3">
            <button 
              type="submit" 
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all"
            >
              {editing ? 'Cập nhật danh mục' : 'Thêm danh mục'}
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

      {/* Lưới danh mục */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 mt-4">Đang tải danh mục...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Danh mục thu nhập */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-emerald-900">Danh mục thu nhập</h3>
                <span className="ml-auto text-sm font-semibold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                  {incomeCategories.length}
                </span>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {incomeCategories.length === 0 ? (
                <p className="text-center py-8 text-slate-500 text-sm">Chưa có danh mục thu nhập</p>
              ) : (
                incomeCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-emerald-50 rounded-xl border border-emerald-100 hover:border-emerald-300 transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                        <Tag className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-semibold text-slate-800">{cat.name}</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(cat)} 
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(cat.id)} 
                        className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Danh mục chi tiêu */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-rose-50 border-b border-rose-100">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-600" />
                <h3 className="text-lg font-bold text-rose-900">Danh mục chi tiêu</h3>
                <span className="ml-auto text-sm font-semibold text-rose-600 bg-rose-100 px-3 py-1 rounded-full">
                  {expenseCategories.length}
                </span>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {expenseCategories.length === 0 ? (
                <p className="text-center py-8 text-slate-500 text-sm">Chưa có danh mục chi tiêu</p>
              ) : (
                expenseCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-rose-50 rounded-xl border border-rose-100 hover:border-rose-300 transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-rose-500 rounded-lg flex items-center justify-center">
                        <Tag className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-semibold text-slate-800">{cat.name}</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(cat)} 
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(cat.id)} 
                        className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;