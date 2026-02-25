import React, { useState } from 'react'; // useState -  It is the fundamental way for components to "remember" data 
// and trigger re-renders when that data changes, making the UI dynamic and interactive.
import axios from 'axios'; // conects node js to the server
import './Login.css';

const Login = ({ onLoginSuccess, onGoToSignup }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Send request to your Node.js server
            const response = await axios.post('http://localhost:5000/auth/login', {
                username,
                password
            }); 

            // Extract token from response
            const { token } = response.data;

            // Save token to LocalStorage (The "Digital ID Card")
            localStorage.setItem('token', token);

            // Tell the App we are logged in
            onLoginSuccess();
            
        } catch (err) {
            setError('Invalid username or password');
        }
    };

    return (
        <div className="login-container">
            <form className="login-card" onSubmit={handleSubmit}>
                <h2>Support Login</h2>
                {error && <div className="error-message">{error}</div>}
                <div className="form-group">
                    <label>Username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required 
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                    />
                </div>
                <button type="submit" className="login-button">Login</button>
                <p style={{ textAlign: 'center', marginTop: '10px' }}>
                    Don't have an account? 
                    <span style={{ color: '#007bff', cursor: 'pointer' }} onClick={onGoToSignup}> Sign Up</span>
                </p>
            </form>
        </div>
    );
};

export default Login;