import { useState, useEffect } from 'react';
import axios from 'axios';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [trendingScams, setTrendingScams] = useState(null);

  // ✅ Fix: Use useEffect instead of useState for fetching data
  useEffect(() => {
    fetchTrendingScams();
  }, []); // Empty dependency array means this runs once when component mounts

  const fetchTrendingScams = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/search/trending');
      if (response.data.success) {
        setTrendingScams(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching trending scams:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      setError('Please enter a name, phone number, or email');
      return;
    }
    
    setLoading(true);
    setError('');
    setSearchResults(null);
    setSelectedClient(null);
    
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.get(`http://localhost:5000/api/search?query=${encodeURIComponent(searchQuery)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      
      if (response.data.success && response.data.data.length > 0) {
        setSearchResults(response.data);
      } else {
        setError('No clients found matching your search');
      }
    } catch (err) {
      console.error('Search error:', err);
      if (err.response?.status === 404) {
        setError('No clients found matching your search');
      } else {
        setError('Error searching. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchClientDetails = async (clientId) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/search/${clientId}`);
      if (response.data.success) {
        setSelectedClient(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching client details:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch(riskLevel) {
      case 'Safe': return 'bg-green-100 text-green-800 border-green-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'High': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskEmoji = (riskLevel) => {
    switch(riskLevel) {
      case 'Safe': return '🟢';
      case 'Medium': return '🟡';
      case 'High': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          🔍 Freelancer Scam Alert System
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Search any client before working with them. Protect yourself from scams and fraudulent clients.
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter client name, phone number, or email..."
            className="flex-1 px-5 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-10 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Searching...
              </>
            ) : (
              <>
                🔍 Search Client
              </>
            )}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
          ❌ {error}
        </div>
      )}

      {/* Search Results */}
      {searchResults && searchResults.data && searchResults.data.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            📋 Search Results ({searchResults.count} found)
          </h2>
          <div className="space-y-4">
            {searchResults.data.map((result) => (
              <div
                key={result.client._id}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition cursor-pointer"
                onClick={() => fetchClientDetails(result.client._id)}
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-800">
                        {result.client.name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getRiskColor(result.client.riskLevel)}`}>
                        {getRiskEmoji(result.client.riskLevel)} {result.client.riskLevel} Risk
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      {result.client.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <span>📞</span>
                          <span className="text-sm">{result.client.phone}</span>
                        </div>
                      )}
                      {result.client.email && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <span>✉️</span>
                          <span className="text-sm">{result.client.email}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-gray-600">
                        <span>⚠️</span>
                        <span className="text-sm">{result.stats.reportCount} reports</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {result.client.platform?.map((platform, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                          {platform}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-left md:text-right w-full md:w-auto">
                    <div className="text-sm text-gray-500 mb-1">Scam Score</div>
                    <div className="text-2xl font-bold text-gray-800">{result.client.scamScore}%</div>
                    <div className="w-full md:w-32 h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          result.client.scamScore <= 30 ? 'bg-green-500' :
                          result.client.scamScore <= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${result.client.scamScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trending Scams Section */}
      {!searchResults && trendingScams && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🔥 Trending Scams</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-semibold text-gray-800 mb-3">Most Common Scam Types</h3>
              <div className="space-y-3">
                {trendingScams.trendingScams?.map((scam, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-gray-700">{scam.type}</span>
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm">{scam.count} reports</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="font-semibold text-gray-800 mb-3">Most Targeted Platforms</h3>
              {trendingScams.mostTargetedPlatform && (
                <div className="text-center">
                  <div className="text-4xl mb-2">⚠️</div>
                  <p className="text-lg font-semibold text-gray-800">{trendingScams.mostTargetedPlatform.platform}</p>
                  <p className="text-gray-500">{trendingScams.mostTargetedPlatform.count} reported scams</p>
                </div>
              )}
              <p className="text-sm text-gray-500 mt-4 text-center">
                Total scams tracked: {trendingScams.totalScams}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Safety Tips */}
      {!searchResults && (
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h2 className="text-xl font-bold text-blue-800 mb-4">🛡️ Safety Tips for Freelancers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">1️⃣</span>
              <p className="text-gray-700">Always search client before accepting any project</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">2️⃣</span>
              <p className="text-gray-700">Never pay advance fees or registration charges</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">3️⃣</span>
              <p className="text-gray-700">Keep all communication on the freelance platform</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">4️⃣</span>
              <p className="text-gray-700">Report suspicious clients to help the community</p>
            </div>
          </div>
        </div>
      )}

      {/* Client Details Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Client Details</h2>
              <button
                onClick={() => setSelectedClient(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              {/* Client Info */}
              <div className="mb-6">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <h3 className="text-2xl font-bold text-gray-800">{selectedClient.client.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getRiskColor(selectedClient.client.riskLevel)}`}>
                    {getRiskEmoji(selectedClient.client.riskLevel)} {selectedClient.client.riskLevel} Risk
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Scam Score</p>
                    <p className="text-3xl font-bold text-gray-800">{selectedClient.client.scamScore}%</p>
                    <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          selectedClient.client.scamScore <= 30 ? 'bg-green-500' :
                          selectedClient.client.scamScore <= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${selectedClient.client.scamScore}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Total Reports</p>
                    <p className="text-3xl font-bold text-gray-800">{selectedClient.client.totalReports}</p>
                  </div>
                </div>
              </div>

              {/* Reports Section */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">📋 Scam Reports</h3>
                {selectedClient.reports?.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reports found for this client</p>
                ) : (
                  <div className="space-y-4">
                    {selectedClient.reports?.map((report) => (
                      <div key={report._id} className="border rounded-lg p-4">
                        <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                          <span className="font-semibold text-gray-800">{report.platform}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2">{report.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {report.scamType?.map((type, idx) => (
                            <span key={idx} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                              {type}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;