import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import QuotaPieChart from '../components/charts/QuotaPieChart';
import ProgramBarChart from '../components/charts/ProgramBarChart';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState([
    { title: 'Total Intake', value: '-', icon: 'ri-group-line', iconColor: 'text-blue-600', bgColor: 'bg-blue-50' },
    { title: 'Total Admitted', value: '-', icon: 'ri-user-follow-line', iconColor: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    { title: 'Pending Documents', value: '-', icon: 'ri-file-warning-line', iconColor: 'text-amber-600', bgColor: 'bg-amber-50' },
    { title: 'Pending Fees', value: '-', icon: 'ri-error-warning-line', iconColor: 'text-rose-600', bgColor: 'bg-rose-50' },
  ]);

  const [quotaData, setQuotaData] = useState([]);
  const [programData, setProgramData] = useState([]);
  const [pendingFeesList, setPendingFeesList] = useState([]);
  const [pendingDocsList, setPendingDocsList] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const [summaryRes, quotaRes, progRes, docsRes, feesRes] = await Promise.all([
          dashboardAPI.getSummary(),
          dashboardAPI.getQuotaWise(),
          dashboardAPI.getProgramWise(),
          dashboardAPI.getPendingDocuments(),
          dashboardAPI.getPendingFees()
        ]);

        if (summaryRes.data && summaryRes.data.success) {
          const sd = summaryRes.data.data;
          setStats([
            { title: 'Total Intake', value: sd.totalIntake || 0, icon: 'ri-group-line', iconColor: 'text-blue-600', bgColor: 'bg-blue-50' },
            { title: 'Total Admitted', value: sd.totalAdmitted || 0, icon: 'ri-user-follow-line', iconColor: 'text-emerald-600', bgColor: 'bg-emerald-50' },
            { title: 'Pending Documents', value: sd.pendingDocs || 0, icon: 'ri-file-warning-line', iconColor: 'text-amber-600', bgColor: 'bg-amber-50' },
            { title: 'Pending Fees', value: sd.pendingFees || 0, icon: 'ri-error-warning-line', iconColor: 'text-rose-600', bgColor: 'bg-rose-50' },
          ]);
        }

        if (quotaRes.data?.success) setQuotaData(quotaRes.data.data || []);
        if (progRes.data?.success) setProgramData(progRes.data.data || []);
        if (docsRes.data?.success) setPendingDocsList(docsRes.data.data || []);
        if (feesRes.data?.success) setPendingFeesList(feesRes.data.data || []);

      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-500 font-medium text-sm">Aggregating admissions data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full relative">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
        <i className="ri-dashboard-3-line text-blue-600 mr-2"></i> Overview
      </h1>
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md shadow-sm">
          <div className="flex">
            <i className="ri-error-warning-fill text-red-500 text-lg mr-3"></i>
            <p className="text-sm text-red-700 font-medium">API Error: {error}</p>
          </div>
        </div>
      )}
      
      {/* 4 Block Stats Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((item) => (
          <div key={item.title} className="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl transition-all hover:shadow-md hover:-translate-y-1">
            <div className="p-5 flex items-center">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.bgColor} ${item.iconColor}`}>
                <i className={`${item.icon} text-2xl`}></i>
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500 truncate">{item.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Bar Chart Canvas - Taking up 2/3 of space logically */}
        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-gray-900 mb-6 flex items-center">
             <i className="ri-bar-chart-box-line text-blue-500 mr-2 text-lg"></i> Intake vs Filled (Program-wise)
          </h2>
          <ProgramBarChart data={programData} />
        </div>

        {/* Pie Chart Canvas */}
        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-6 flex items-center">
            <i className="ri-pie-chart-2-line text-blue-500 mr-2 text-lg"></i> Quota-wise Distribution
          </h2>
          <QuotaPieChart data={quotaData} />
        </div>

      </div>

      {/* Analytics Action Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Fees Table */}
        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
            <h2 className="text-base font-semibold text-gray-900 flex items-center">
              <i className="ri-money-dollar-circle-line text-rose-500 mr-2 text-lg"></i> Pending Fee Follow-ups
            </h2>
            <span className="bg-rose-100 text-rose-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{pendingFeesList.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Applicant</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Program</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {pendingFeesList.length > 0 ? pendingFeesList.slice(0, 5).map(app => (
                  <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{app.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{app.program}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-right text-sm">
                      <button className="text-blue-600 hover:text-blue-800 font-medium">Notify</button>
                    </td>
                  </tr>
                )) : <tr><td colSpan="3" className="px-4 py-8 text-center text-sm text-gray-500">All fees collected!</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* Docs Table */}
        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
            <h2 className="text-base font-semibold text-gray-900 flex items-center">
              <i className="ri-file-warning-line text-amber-500 mr-2 text-lg"></i> Verification Pending
            </h2>
            <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{pendingDocsList.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Applicant</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Program</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {pendingDocsList.length > 0 ? pendingDocsList.slice(0, 5).map(app => (
                  <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{app.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{app.program}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-right text-sm">
                      <button className="text-blue-600 hover:text-blue-800 font-medium">Verify</button>
                    </td>
                  </tr>
                )) : <tr><td colSpan="3" className="px-4 py-8 text-center text-sm text-gray-500">All docs verified!</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
