import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    verifiedReports: 0
  });

  useEffect(() => {
    fetchUserReports();
  }, []);

  const fetchUserReports = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.log('No token found');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://localhost:5000/api/reports/user/my-reports', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setReports(response.data.data);
        setStats({
          totalReports: response.data.data.length,
          pendingReports: response.data.data.filter(r => r.status === 'pending').length,
          verifiedReports: response.data.data.filter(r => r.status === 'verified').length
        });
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const openReportModal = (report) => {
    setSelectedReport(report);
  };

  const closeModal = () => {
    setSelectedReport(null);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      verified: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back, {user?.name || 'Freelancer'}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your reports</p>
        </div>
        <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-medium">
          ✅ Verified Freelancer
        </span>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
          <p className="text-gray-500 text-sm">Total Reports</p>
          <p className="text-2xl md:text-3xl font-bold text-gray-800">{stats.totalReports}</p>
        </div>
        
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
          <p className="text-gray-500 text-sm">Pending Review</p>
          <p className="text-2xl md:text-3xl font-bold text-gray-800">{stats.pendingReports}</p>
        </div>
        
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border-l-4 border-green-500">
          <p className="text-gray-500 text-sm">Verified Scams</p>
          <p className="text-2xl md:text-3xl font-bold text-gray-800">{stats.verifiedReports}</p>
        </div>
      </div>

      {/* Your Reports Section */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">📋 Your Submitted Reports</h2>
          <p className="text-gray-500 text-sm mt-1">Click on any report to view full details</p>
        </div>
        
        <div className="p-6">
          {reports.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-lg font-medium text-gray-800">No reports yet</h3>
              <p className="text-gray-500 mt-1">You haven't submitted any scam reports yet.</p>
              <a 
                href="/report" 
                className="inline-block mt-4 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Report Your First Scam
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report, index) => (
                <div 
                  key={report._id || index} 
                  onClick={() => openReportModal(report)}
                  className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {report.client?.name || 'Client Name'}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(report.status)}`}>
                          {report.status || 'pending'}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                        {report.description}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                        <span>🔗 {report.platform || 'Unknown'}</span>
                        <span>📅 {new Date(report.createdAt).toLocaleDateString()}</span>
                        <span>⚠️ {report.scamType?.join(', ') || 'Not specified'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle upvote
                        }}
                        className="text-green-600 hover:text-green-700 text-sm"
                      >
                        👍 {report.upvotes || 0}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Report Details</h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              {/* Client Info */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Client Information</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p><strong>Name:</strong> {selectedReport.client?.name}</p>
                  {selectedReport.client?.phone && <p><strong>Phone:</strong> {selectedReport.client.phone}</p>}
                  {selectedReport.client?.email && <p><strong>Email:</strong> {selectedReport.client.email}</p>}
                </div>
              </div>

              {/* Report Details */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Report Details</h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <p><strong>Platform:</strong> {selectedReport.platform}</p>
                  <p><strong>Scam Type:</strong> {selectedReport.scamType?.join(', ')}</p>
                  <p><strong>Status:</strong> 
                    <span className={`ml-2 text-xs px-2 py-1 rounded-full ${getStatusBadge(selectedReport.status)}`}>
                      {selectedReport.status}
                    </span>
                  </p>
                  <p><strong>Date Reported:</strong> {new Date(selectedReport.createdAt).toLocaleString()}</p>
                  <p><strong>Description:</strong></p>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedReport.description}</p>
                </div>
              </div>

              {/* Proof URLs if any */}
              {selectedReport.proofUrls && selectedReport.proofUrls.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Evidence</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {selectedReport.proofUrls.map((url, index) => (
                      <a 
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline block mb-1"
                      >
                        📎 View Evidence {index + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={closeModal}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;