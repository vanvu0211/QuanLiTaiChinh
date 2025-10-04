import { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Filter } from 'lucide-react';

const API_URL = 'https://personalfinance.tryasp.net/api';

// Hàm định dạng số tiền sang VNĐ
const formatCurrency = (amount) => {
  return amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' VNĐ';
};

function Dashboard() {
  const [report, setReport] = useState({ totalIncome: 0, totalExpense: 0, balance: 0, details: [] });
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/transactions/report?month=${month}&year=${year}`);
      setReport({
        totalIncome: res.data.totalIncome,
        totalExpense: res.data.totalExpense,
        balance: res.data.balance,
        details: res.data.details
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Tiêu đề */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Tổng quan tài chính</h1>
          <p className="text-slate-500 mt-1">Theo dõi thu nhập và chi tiêu</p>
        </div>
        
        {/* Bộ lọc ngày */}
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-md border border-slate-200">
          <Calendar className="w-5 h-5 text-slate-400 ml-2" />
          <select 
            value={month} 
            onChange={(e) => setMonth(e.target.value)} 
            className="px-3 py-2 border-r border-slate-200 focus:outline-none font-medium text-slate-700"
          >
            {monthNames.map((name, i) => (
              <option key={i + 1} value={i + 1}>{name}</option>
            ))}
          </select>
          <input 
            type="number" 
            value={year} 
            onChange={(e) => setYear(e.target.value)} 
            className="w-24 px-3 py-2 focus:outline-none font-medium text-slate-700"
          />
        </div>
      </div>

      {/* Thẻ thống kê */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tổng thu nhập */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-emerald-100 text-sm font-medium">+{report.details.filter(t => t.category?.isIncome).length} giao dịch</span>
          </div>
          <h2 className="text-sm font-medium text-emerald-100 mb-1">Tổng thu nhập</h2>
          <p className="text-3xl font-bold">{formatCurrency(report.totalIncome)}</p>
        </div>

        {/* Tổng chi tiêu */}
        <div className="bg-gradient-to-br from-rose-500 to-rose-600 p-6 rounded-2xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="text-rose-100 text-sm font-medium">{report.details.filter(t => !t.category?.isIncome).length} giao dịch</span>
          </div>
          <h2 className="text-sm font-medium text-rose-100 mb-1">Tổng chi tiêu</h2>
          <p className="text-3xl font-bold">{formatCurrency(report.totalExpense)}</p>
        </div>

        {/* Số dư */}
        <div className={`bg-gradient-to-br ${report.balance >= 0 ? 'from-blue-500 to-blue-600' : 'from-amber-500 to-amber-600'} p-6 rounded-2xl shadow-lg text-white`}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <DollarSign className="w-6 h-6" />
            </div>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${report.balance >= 0 ? 'bg-blue-400/30' : 'bg-amber-400/30'}`}>
              {report.balance >= 0 ? 'Thặng dư' : 'Thâm hụt'}
            </span>
          </div>
          <h2 className={`text-sm font-medium mb-1 ${report.balance >= 0 ? 'text-blue-100' : 'text-amber-100'}`}>Số dư ròng</h2>
          <p className="text-3xl font-bold">{formatCurrency(Math.abs(report.balance))}</p>
        </div>
      </div>

      {/* Bảng giao dịch */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Giao dịch gần đây</h2>
            <span className="text-sm text-slate-500">{report.details.length} mục</span>
          </div>
        </div>
        
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 mt-4">Đang tải giao dịch...</p>
          </div>
        ) : report.details.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">Không tìm thấy giao dịch trong khoảng thời gian này</p>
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {report.details.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-slate-700">
                        {dayjs(tx.date).format('DD MMM, YYYY')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        tx.category?.isIncome 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-rose-100 text-rose-700'
                      }`}>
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

export default Dashboard;