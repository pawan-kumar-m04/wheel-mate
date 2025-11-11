import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  MapPin, 
  Search, 
  Navigation, 
  Star, 
  Plus, 
  X, 
  Menu, 
  ChevronLeft,
  Loader2,
  AlertTriangle,
  HeartPulse,
  Siren,
  Phone,
  Send,
  Accessibility,
  Store,
  Utensils,
  Wrench,
  ShieldAlert,
  User,
  Lock,
  LogIn,
  LogOut,
  UserPlus
} from 'lucide-react';

// --- API Configuration ---
const API_BASE_URL = 'http://localhost:5000/api';

// --- Utility Functions ---
function getDistance(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
    return null;
  }
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    0.5 - Math.cos(dLat) / 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    (1 - Math.cos(dLon)) / 2;
  return R * 2 * Math.asin(Math.sqrt(a)); // Distance in km
}

// --- Main App Controller ---
// This component decides whether to show the Login page or the main app
export default function App() {
  const [token, setToken] = useState(localStorage.getItem('wheel-mate-token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('wheel-mate-user')));
  const [message, setMessage] = useState(null); // Global message
  const [loading, setLoading] = useState(false); // Global loading

  const closeMessage = () => setMessage(null);
  
  // This runs when the app loads
  useEffect(() => {
    // You could add a check here to verify the token is still valid
    // For now, we'll just trust the one in localStorage
  }, []);

  const handleLoginSuccess = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('wheel-mate-token', data.token);
    localStorage.setItem('wheel-mate-user', JSON.stringify(data.user));
    setMessage({ type: 'success', text: 'Logged in successfully!' });
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('wheel-mate-token');
    localStorage.removeItem('wheel-mate-user');
    setMessage({ type: 'success', text: 'Logged out.' });
  };

  return (
    <>
      {message && (
        <MessageBox 
          type={message.type} 
          text={message.text} 
          onClose={closeMessage} 
        />
      )}
      {loading && <LoadingSpinner />}
      
      {!token ? (
        <LoginPage 
          onLoginSuccess={handleLoginSuccess} 
          setMessage={setMessage} 
          setLoading={setLoading}
        />
      ) : (
        <WheelMateApp 
          token={token} 
          user={user} 
          onLogout={handleLogout}
          globalMessage={message}
          setGlobalMessage={setMessage}
          setGlobalLoading={setLoading}
        />
      )}
    </>
  );
}

// --- NEW: Login Page Component ---
function LoginPage({ onLoginSuccess, setMessage, setLoading }) {
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username || !password) {
      setMessage({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }
    
    setLoading(true);
    const url = isLoginView 
      ? `${API_BASE_URL}/auth/login` 
      : `${API_BASE_URL}/auth/register`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (isLoginView) {
        // Successful Login
        onLoginSuccess(data);
      } else {
        // Successful Register
        setMessage({ type: 'success', text: 'Registered successfully! Please log in.' });
        setIsLoginView(true); // Switch to login view
        setUsername(''); // Clear fields
        setPassword('');
      }

    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-gray-100 text-gray-800">
      <div className="w-full max-w-md m-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex justify-center mb-6">
            <Accessibility className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
            Welcome to WHEEL-MATE
          </h1>
          <p className="text-center text-gray-600 mb-8">
            {isLoginView ? 'Sign in to your account' : 'Create a new account'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-gray-400">
                <User className="h-5 w-5" />
              </span>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-gray-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center"
            >
              {isLoginView ? <LogIn className="h-5 w-5 mr-2" /> : <UserPlus className="h-5 w-5 mr-2" />}
              {isLoginView ? 'Sign In' : 'Register'}
            </button>
          </form>

          <div className="text-center mt-6">
            <button
              onClick={() => setIsLoginView(!isLoginView)}
              className="text-sm text-blue-600 hover:underline"
            >
              {isLoginView ? "Don't have an account? Register" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Your Original App, Renamed ---
function WheelMateApp({ token, user, onLogout, globalMessage, setGlobalMessage, setGlobalLoading }) {
  const [currentView, setCurrentView] = useState('home');
  const [userLocation, setUserLocation] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState(null);

  const fetchFacilities = useCallback(async () => {
    setGlobalLoading(true);
    try {
      // This route is public, so no token needed
      const response = await fetch(`${API_BASE_URL}/facilities`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setFacilities(data);
    } catch (error) {
      console.error('Failed to fetch facilities:', error);
      setGlobalMessage({ type: 'error', text: 'Could not load facilities. Is the backend server running?' });
    } finally {
      setGlobalLoading(false);
    }
  }, [setGlobalLoading, setGlobalMessage]);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  const findMyLocation = () => {
    setGlobalLoading(true);
    setGlobalMessage(null);
    setTimeout(() => {
      const mockLocation = { lat: 12.9716, lng: 77.5946 };
      setUserLocation(mockLocation);
      setGlobalLoading(false);
      setGlobalMessage({ type: 'success', text: 'Mock location set!' });
    }, 1500);
  };

  const sortedFacilities = useMemo(() => {
    if (!userLocation) return facilities;
    return [...facilities]
      .map(f => ({
        ...f,
        distance: getDistance(userLocation.lat, userLocation.lng, f.lat, f.lng)
      }))
      .sort((a, b) => a.distance - b.distance);
  }, [facilities, userLocation]);

  const navigate = (view) => {
    setCurrentView(view);
    setSelectedFacility(null);
    // setGlobalMessage(null); // Don't clear message on navigate
  };

  const viewFacility = (facility) => {
    setSelectedFacility(facility);
    setCurrentView('detail');
  };

  const handleAddFacility = async (newFacilityData) => {
    setGlobalLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/facilities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // --- ADD THE TOKEN ---
        },
        body: JSON.stringify(newFacilityData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to add facility');
      }

      setGlobalMessage({ type: 'success', text: 'Facility submitted!' });
      fetchFacilities();
      navigate('home');
    } catch (error) {
      console.error('Failed to add facility:', error);
      setGlobalMessage({ type: 'error', text: `Could not add facility: ${error.message}` });
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleAddFeedback = async (facilityId, newRating, feedbackComment) => {
    setGlobalLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/facilities/${facilityId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // --- ADD THE TOKEN ---
        },
        body: JSON.stringify({ rating: newRating, feedback: feedbackComment }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to submit feedback');
      }

      const updatedFacility = await response.json();
      setFacilities(prevFacilities => 
        prevFacilities.map(f => (f._id === facilityId ? updatedFacility : f))
      );
      setSelectedFacility(updatedFacility);
      setGlobalMessage({ type: 'success', text: 'Thank you for your feedback!' });
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      setGlobalMessage({ type: 'error', text: `Could not submit feedback: ${error.message}` });
    } finally {
      setGlobalLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans bg-gray-100 text-gray-800">
      <Header 
        navigate={navigate} 
        user={user}
        onLogout={onLogout}
        // Pass mobile menu state
      />
      
      {/* Messages and Loading are now handled by the parent App component */}

      <main className="flex-grow w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {currentView === 'home' && (
          <HomeView
            userLocation={userLocation}
            findMyLocation={findMyLocation}
            facilities={sortedFacilities}
            viewFacility={viewFacility}
            loading={false} // Handled globally
          />
        )}
        {currentView === 'emergency' && (
          <EmergencyView 
            setMessage={setGlobalMessage} 
          />
        )}
        {currentView === 'add' && (
          <AddFacilityView 
            navigate={navigate} 
            setMessage={setGlobalMessage}
            onFacilityAdded={handleAddFacility}
          />
        )}
        {currentView === 'detail' && selectedFacility && (
          <FacilityDetailView
            facility={selectedFacility}
            navigate={navigate}
            setMessage={setGlobalMessage}
            onFeedbackSubmitted={handleAddFeedback}
          />
        )}
      </main>
      
      <Footer />
    </div>
  );
}

// --- All Your Other Components (Header is modified) ---

function Header({ navigate, user, onLogout }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', view: 'home', icon: MapPin },
    { name: 'Emergency', view: 'emergency', icon: ShieldAlert },
    { name: 'Add Facility', view: 'add', icon: Plus },
  ];

  const handleNav = (view) => {
    navigate(view);
    setIsMobileMenuOpen(false);
  }

  const handleLogout = () => {
    onLogout();
    setIsMobileMenuOpen(false);
  }

  return (
    <header className="w-full bg-blue-600 text-white shadow-lg sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex-shrink-0 flex items-center cursor-pointer"
            onClick={() => handleNav('home')}
          >
            <Accessibility className="h-8 w-8 mr-2 animate-pulse" />
            <span className="font-bold text-2xl tracking-tight">WHEEL-MATE</span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNav(item.view)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  item.view === 'emergency' 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'hover:bg-blue-700'
                }`}
              >
                <item.icon className="inline-block h-5 w-5 mr-1" />
                {item.name}
              </button>
            ))}
            {/* NEW: Logout Button (Desktop) */}
            <span className="text-blue-200 text-sm hidden lg:block">|</span>
            <span className="text-blue-200 text-sm hidden lg:block ml-2">
              Hi, {user.username}
            </span>
            <button
              onClick={handleLogout}
              className="ml-2 px-3 py-2 rounded-md text-sm font-medium bg-blue-700 hover:bg-blue-800 transition-colors duration-200"
            >
              <LogOut className="inline-block h-5 w-5 mr-1" />
              Logout
            </button>
          </div>
          
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-blue-200 hover:text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-blue-700">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNav(item.view)}
                className={`w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                  item.view === 'emergency' 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'hover:bg-blue-700'
                }`}
              >
                <item.icon className="inline-block h-5 w-5 mr-2" />
                {item.name}
              </button>
            ))}
            {/* NEW: Logout Button (Mobile) */}
            <div className="border-t border-blue-700 pt-3 mt-2">
              <div className="flex items-center px-3 py-2">
                <User className="h-5 w-5 text-blue-200 mr-2" />
                <span className="text-base font-medium text-white">Hi, {user.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center px-3 py-2 rounded-md text-base font-medium bg-blue-700 hover:bg-blue-800 transition-colors duration-200"
              >
                <LogOut className="inline-block h-5 w-5 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="w-full bg-gray-800 text-gray-300 py-6 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm">&copy; {new Date().getFullYear()} WHEEL-MATE. All rights reserved.</p>
        <p className="text-xs mt-1">Promoting accessibility and independence.</p>
      </div>
    </footer>
  );
}

function LoadingSpinner() {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999]">
      <Loader2 className="h-16 w-16 text-blue-500 animate-spin" />
    </div>
  );
}

function MessageBox({ type, text, onClose }) {
  const isError = type === 'error';
  
  useEffect(() => {
    // Automatically close success messages after 3 seconds
    if (type === 'success') {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer); // Clear timeout if component unmounts
    }
  }, [type, onClose]);

  return (
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 w-11/12 max-w-md p-4 rounded-md shadow-lg z-[998] flex items-center justify-between ${
      isError ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'
    }`}
    >
      <div className="flex items-center">
        {isError && <AlertTriangle className="h-5 w-5 mr-2" />}
        <span>{text}</span>
      </div>
      <button onClick={onClose} className="ml-4">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

function HomeView({ userLocation, findMyLocation, facilities, viewFacility, loading }) {
  const [filter, setFilter] = useState('all');
  
  const filters = [
    { key: 'all', label: 'All', icon: Search },
    { key: 'hospital', label: 'Hospitals', icon: HeartPulse },
    { key: 'police', label: 'Police', icon: Siren },
    { key: 'restaurant', label: 'Restaurants', icon: Utensils },
    { key: 'repair', label: 'Repair', icon: Wrench },
    { key: 'toilet', label: 'Toilets', icon: Store },
  ];

  const filteredFacilities = useMemo(() => {
    return facilities.filter(f => {
      if (filter === 'all') return true;
      return f.type === filter;
    });
  }, [facilities, filter]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Find Accessible Places Near You</h1>
        <p className="text-gray-600 mb-6">Click the button below to use your location and find nearby wheelchair-friendly facilities.</p>
        <button
          onClick={findMyLocation}
          disabled={loading}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
        >
          {loading ? (
            <Loader2 className="h-6 w-6 mr-2 animate-spin" />
          ) : (
            <MapPin className="h-6 w-6 mr-2" />
          )}
          {userLocation ? 'Update My Location' : 'Find My Location'}
        </button>
        {userLocation && (
          <p className="text-sm text-gray-500 mt-4">
            Your location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
          </p>
        )}
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold mb-3 text-center sm:text-left">Filter by Category:</h2>
        <div className="flex flex-wrap gap-2 justify-center">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === f.key
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <f.icon className="h-4 w-4 mr-1.5" />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <FacilityList 
        facilities={filteredFacilities} 
        viewFacility={viewFacility}
        userLocation={userLocation}
      />
    </div>
  );
}

function FacilityList({ facilities, viewFacility, userLocation }) {
  if (facilities.length === 0) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-md text-center">
        <h2 className="text-xl font-semibold text-gray-700">No facilities found.</h2>
        <p className="text-gray-500 mt-2">Your database might be empty. Try adding a new facility!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {facilities.map(facility => (
        <FacilityCard 
          key={facility._id}
          facility={facility} 
          viewFacility={viewFacility}
          userLocation={userLocation}
        />
      ))}
    </div>
  );
}

function FacilityCard({ facility, viewFacility, userLocation }) {
  const getIcon = (type) => {
    switch (type) {
      case 'hospital': return <HeartPulse className="h-5 w-5" />;
      case 'police': return <Siren className="h-5 w-5" />;
      case 'restaurant': return <Utensils className="h-5 w-5" />;
      case 'repair': return <Wrench className="h-5 w-5" />;
      case 'toilet': return <Store className="h-5 w-5" />;
      default: return <MapPin className="h-5 w-5" />;
    }
  };

  return (
    <div 
      className={`bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 cursor-pointer ${
        !facility.accessible ? 'border-l-4 border-red-500' : 'border-l-4 border-green-500'
      }`}
      onClick={() => viewFacility(facility)}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-grow pr-4">
            <h3 className="text-xl font-bold text-gray-800 truncate">{facility.name}</h3>
            <div className={`flex items-center text-sm capitalize font-medium ${
                facility.accessible ? 'text-green-600' : 'text-red-600'
              }`}>
              {facility.accessible ? (
                <>
                  <Accessibility className="h-4 w-4 mr-1" /> Fully Accessible
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 mr-1" /> Not Accessible
                </>
              )}
            </div>
          </div>
          <div className={`flex-shrink-0 p-2 rounded-full text-blue-600 bg-blue-100`}>
            {getIcon(facility.type)}
          </div>
        </div>
        
        <p className="text-gray-600 text-sm mb-4">{facility.address}</p>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Star className="h-5 w-5 text-yellow-400 fill-current" />
            <span className="text-gray-700 font-semibold ml-1">{facility.rating.toFixed(1)}</span>
            <span className="text-gray-500 text-sm ml-1">({facility.ratings.length} ratings)</span>
          </div>
          {userLocation && facility.distance != null && (
            <span className="text-sm font-semibold text-blue-600 bg-blue-100 px-2.5 py-0.5 rounded-full">
              ~{facility.distance.toFixed(1)} km
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function FacilityDetailView({ facility, navigate, setMessage, onFeedbackSubmitted }) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      setMessage({ type: 'error', text: 'Please select a star rating.' });
      return;
    }
    
    setIsSubmitting(true);
    onFeedbackSubmitted(facility._id, rating, feedback)
      .finally(() => {
        setFeedback('');
        setRating(0);
        setIsSubmitting(false);
      });
  };
  
  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-lg max-w-4xl mx-auto">
      <button
        onClick={() => navigate('home')}
        className="flex items-center text-blue-600 hover:underline mb-4"
      >
        <ChevronLeft className="h-5 w-5 mr-1" />
        Back to list
      </button>

      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 sm:mb-0">{facility.name}</h1>
        <div className="flex items-center">
          <Star className="h-6 w-6 text-yellow-400 fill-current" />
          <span className="text-2xl text-gray-700 font-bold ml-1">{facility.rating.toFixed(1)}</span>
          <span className="text-lg text-gray-500 ml-2 mt-1">({facility.ratings.length} ratings)</span>
        </div>
      </div>

      <div className={`p-4 rounded-md mb-6 ${
        facility.accessible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      }`}>
        <div className="flex items-center font-semibold">
          {facility.accessible ? <Accessibility className="h-5 w-5 mr-2" /> : <AlertTriangle className="h-5 w-5 mr-2" />}
          {facility.accessible ? 'Fully Accessible' : 'Accessibility Issues Reported'}
        </div>
        <p className="text-sm mt-1 ml-7">{facility.notes}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Details</h2>
          <p className="text-gray-600 mb-2">
            <strong className="font-medium text-gray-800">Address:</strong> {facility.address}
          </p>
          <p className="text-gray-600 capitalize">
            <strong className="font-medium text-gray-800">Type:</strong> {facility.type}
          </p>
          <button
            onClick={() => setMessage({ type: 'success', text: 'Navigation started (simulated)!' })}
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center"
          >
            <Navigation className="h-5 w-5 mr-2" />
            Get Directions
          </button>
        </div>
        
        <div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Location</h2>
          <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
            [Map Placeholder - Integrate Google Maps API here]
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-t pt-6">Leave Feedback</h2>
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating (1-5)</label>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  className={`h-8 w-8 cursor-pointer transition-colors ${
                    star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                  }`}
                  onClick={() => !isSubmitting && setRating(star)}
                />
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">
              Your Comments (optional)
            </label>
            <textarea
              id="feedback"
              rows="4"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tell us about your experience..."
              disabled={isSubmitting}
            ></textarea>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex justify-center items-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}

function EmergencyView({ setMessage }) {
  const handleEmergencyClick = (type) => {
    setMessage({
      type: 'success',
      text: `Simulating call to ${type}. In a real app, this would dial the number.`
    });
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-lg max-w-2xl mx-auto text-center">
      <div className="flex justify-center items-center mb-4">
        <ShieldAlert className="h-16 w-16 text-red-500" />
      </div>
      <h1 className="text-4xl font-bold text-red-600 mb-4">Emergency Assistance</h1>
      <p className="text-gray-600 mb-8 text-lg">
        In case of an emergency, please use the buttons below to contact the nearest services.
      </p>
      <div className="space-y-6">
        <button
          onClick={() => handleEmergencyClick('Nearest Hospital')}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-6 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center text-2xl"
        >
          <HeartPulse className="h-8 w-8 mr-4" />
          Call Nearest Hospital
        </button>
        <button
          onClick={() => handleEmergencyClick('Nearest Police')}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold py-6 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center text-2xl"
        >
          <Siren className="h-8 w-8 mr-4" />
          Call Nearest Police
        </button>
        <button
          onClick={() => handleEmergencyClick('Emergency Contact')}
          className="w-full bg-gray-700 hover:bg-gray-800 text-white font-extrabold py-6 px-8 rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center text-2xl"
        >
          <Phone className="h-8 w-8 mr-4" />
          Call Emergency Contact
        </button>
      </div>
    </div>
  );
}

function AddFacilityView({ navigate, setMessage, onFacilityAdded }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [type, setType] = useState('restaurant');
  const [notes, setNotes] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !address || !lat || !lng) {
      setMessage({ type: 'error', text: 'Please fill in all fields (name, address, latitude, longitude).' });
      return;
    }
    
    setIsSubmitting(true);
    onFacilityAdded({ 
      name, 
      address, 
      type, 
      notes, 
      lat: parseFloat(lat),
      lng: parseFloat(lng)
    })
    .finally(() => {
      // This is hacky, but AddFacilityView doesn't know about the global loading state
      // In a real app, you'd use global state (Context/Redux)
      setTimeout(() => setIsSubmitting(false), 1000);
    });
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-lg max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Add a New Facility</h1>
      <p className="text-center text-gray-600 mb-6">
        Help the community by adding new wheelchair-accessible locations you've found.
      </p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Facility Name</label>
          <input
            type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., City General Hospital" disabled={isSubmitting}
          />
        </div>
        
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
          <input
            type="text" id="address" value={address} onChange={(e) => setAddress(e.target.value)} required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., 123 Main St, City Center" disabled={isSubmitting}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lat" className="block text-sm font-medium text-gray-700">Latitude</label>
            <input
              type="number" id="lat" step="any" value={lat} onChange={(e) => setLat(e.target.value)} required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="e.g., 12.9716" disabled={isSubmitting}
            />
          </div>
          <div>
            <label htmlFor="lng" className="block text-sm font-medium text-gray-700">Longitude</label>
            <input
              type="number" id="lng" step="any" value={lng} onChange={(e) => setLng(e.target.value)} required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="e.g., 77.5946" disabled={isSubmitting}
            />
          </div>
        </div>

        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">Facility Type</label>
          <select
            id="type" value={type} onChange={(e) => setType(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
            disabled={isSubmitting}
          >
            <option value="restaurant">Restaurant</option>
            <option value="hospital">Hospital</option>
            <option value="police">Police Station</option>
            <option value="repair">Repair Shop</option>
            <option value="toilet">Public Toilet</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Accessibility Notes (optional)</label>
          <textarea
            id="notes" rows="4" value={notes} onChange={(e) => setNotes(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., Fully accessible ramps, automatic doors..." disabled={isSubmitting}
          ></textarea>
        </div>
        
        <div className="text-center">
          <button
            type="submit" disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex justify-center items-center py-3 px-8 border border-transparent shadow-lg text-base font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Plus className="h-5 w-5 mr-2" />}
            {isSubmitting ? 'Submitting...' : 'Submit Location'}
          </button>
        </div>
      </form>
    </div>
  );
}