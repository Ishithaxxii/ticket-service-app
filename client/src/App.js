import React, { useState, useEffect } from 'react';
import Login from './Login';
import Signup from './Signup'; // Import Signup
import Dashboard from './Dashboard';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSignup, setShowSignup] = useState(false); // New state

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setIsLoggedIn(true);
  }, []);

  if (isLoggedIn) {
    return (
      <div>
        <nav style={{ padding: '10px', background: '#333', color: '#fff', display: 'flex', justifyContent: 'space-between' }}>
          <span>Support Portal</span>
          <button onClick={() => { localStorage.removeItem('token'); setIsLoggedIn(false); }} style={{ background: 'red', color: 'white', border: 'none', cursor: 'pointer' }}>Logout</button>
        </nav>
        <Dashboard />
      </div>
    );
  }

  // Logic to toggle between Login and Signup
  return (
    <div>
      {showSignup ? (
        <Signup onBackToLogin={() => setShowSignup(false)} />
      ) : (
        <Login 
          onLoginSuccess={() => setIsLoggedIn(true)} 
          onGoToSignup={() => setShowSignup(true)} 
        />
      )}
    </div>
  );
}

export default App;