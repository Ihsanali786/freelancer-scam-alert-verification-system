import { useState } from 'react';

const Report = () => {
  const [formData, setFormData] = useState({
    clientName: '',
    platform: 'Upwork',
    description: '',
    scamType: 'Advance Payment',
    phone: '',
    email: ''
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 5) {
      setError('Maximum 5 files allowed');
      return;
    }
    setFiles(selectedFiles);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    const token = localStorage.getItem('token');
    
    if (!token) {
      setError('Please login first');
      setTimeout(() => window.location.href = '/login', 2000);
      setLoading(false);
      return;
    }
    
    const formDataToSend = new FormData();
    formDataToSend.append('clientName', formData.clientName);
    formDataToSend.append('platform', formData.platform);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('scamType', formData.scamType);
    formDataToSend.append('phone', formData.phone);
    formDataToSend.append('email', formData.email);
    
    files.forEach(file => {
      formDataToSend.append('proofs', file);
    });
    
    try {
      const response = await fetch('http://localhost:5000/api/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type - let browser set it with boundary
        },
        body: formDataToSend
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSuccess('✅ Report submitted successfully with evidence!');
        setFormData({
          clientName: '',
          platform: 'Upwork',
          description: '',
          scamType: 'Advance Payment',
          phone: '',
          email: ''
        });
        setFiles([]);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Error submitting report');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Error submitting report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-red-600 mb-6">⚠️ Report a Scam</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          ❌ {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Client Name *</label>
          <input 
            type="text" 
            className="w-full mt-1 p-2 border rounded-md focus:ring-2 focus:ring-red-500"
            value={formData.clientName}
            onChange={(e) => setFormData({...formData, clientName: e.target.value})} 
            required 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Phone Number</label>
          <input 
            type="text" 
            className="w-full mt-1 p-2 border rounded-md"
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input 
            type="email" 
            className="w-full mt-1 p-2 border rounded-md"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Platform *</label>
          <select 
            className="w-full mt-1 p-2 border rounded-md"
            value={formData.platform}
            onChange={(e) => setFormData({...formData, platform: e.target.value})}
            required
          >
            <option>Upwork</option>
            <option>Fiverr</option>
            <option>Freelancer</option>
            <option>Toptal</option>
            <option>Other</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Scam Type</label>
          <select 
            className="w-full mt-1 p-2 border rounded-md"
            value={formData.scamType}
            onChange={(e) => setFormData({...formData, scamType: e.target.value})}
          >
            <option>Advance Payment</option>
            <option>Fake Payment Proof</option>
            <option>Identity Theft</option>
            <option>No Payment</option>
            <option>Chargeback Fraud</option>
            <option>Other</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Detailed Description *</label>
          <textarea 
            className="w-full mt-1 p-2 border rounded-md h-32"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})} 
            required
            placeholder="Describe what happened in detail..."
          ></textarea>
        </div>
        
        {/* File Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Upload Evidence (Optional)</label>
          <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-red-500 transition">
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="text-3xl mb-2">📸</div>
              <p className="text-gray-600">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-400">PNG, JPG, PDF up to 5MB each (max 5 files)</p>
            </label>
          </div>
          
          {files.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mt-3">
              {files.map((file, index) => (
                <div key={index} className="relative">
                  {file.type.startsWith('image/') ? (
                    <img 
                      src={URL.createObjectURL(file)} 
                      alt={`Preview ${index}`} 
                      className="w-full h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📄</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition disabled:opacity-50"
        >
          {loading ? 'Submitting...' : '🚨 Submit Evidence'}
        </button>
      </form>
    </div>
  );
};

export default Report;