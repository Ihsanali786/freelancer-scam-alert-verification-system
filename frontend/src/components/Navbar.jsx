import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white shadow-lg py-4 px-4 sm:px-8 sticky top-0 z-50">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0">
        
        {/* Logo - Bigger & Bolder */}
        <Link to="/" className="text-3xl sm:text-2xl font-black bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent tracking-tighter">
          FSAVS<span className="text-red-500 bg-none">.</span>
        </Link>
        
        {/* Navigation Links */}
        <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
          
          {/* Search Link */}
          <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200">
            🔍 Search
          </Link>
          
          {user ? (
            <>
              {/* 🌟 LARGE BRIGHT BLUE DASHBOARD BUTTON 🌟 */}
              <Link 
                to="/dashboard" 
                className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:shadow-xl hover:from-blue-600 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
              >
                <span className="text-xl">📊</span>
                <span className="text-base">Dashboard</span>
              </Link>
              
              {/* Report Scam Button - Red & Bold */}
              <Link 
                to="/report" 
                className="bg-gradient-to-r from-red-500 to-red-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:shadow-xl hover:from-red-600 hover:to-red-800 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
              >
                <span className="text-xl">⚠️</span>
                <span>Report Scam</span>
              </Link>
              
              {/* Logout Button */}
              <button 
                onClick={logout} 
                className="text-gray-500 hover:text-red-600 text-sm font-medium px-3 py-2 rounded-lg hover:bg-red-50 transition-all duration-200"
              >
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200">
                🔐 Login
              </Link>
              <Link 
                to="/register" 
                className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:shadow-xl hover:from-blue-600 hover:to-blue-800 transition-all duration-300 transform hover:scale-105"
              >
                ✨ Join Now
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;