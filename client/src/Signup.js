import React, { useState } from 'react';
import axios from 'axios';
import './Login.css'; //reusing the same CSS for styling

const Signup = ({ onBackToLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'Customer' // Default role
    });
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Adjust this URL to match your backend registration route
            await axios.post('http://localhost:5000/auth/register', formData);
            setMessage('Registration successful! Redirecting to login...');
            
            // Wait 2 seconds then go back to login
            setTimeout(() => {
                onBackToLogin();
            }, 2000);
        } catch (err) {
            setMessage(err.response?.data || 'Registration failed');
        }
    };

    return (
        <div className="login-container">
            <form className="login-card" onSubmit={handleSubmit}>
                <h2>Create Account</h2>
                {message && <div className={message.includes('successful') ? 'success-msg' : 'error-message'}>{message}</div>}
                
                <div className="form-group">
                    <label>Username</label>
                    <input 
                        type="text" 
                        onChange={(e) => setFormData({...formData, username: e.target.value})} 
                        required 
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input 
                        type="password" 
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                        required 
                    />
                </div>

                <div className="form-group">
                    <label>Account Type</label>
                    <select 
                        value={formData.role} 
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px' }}
                    >
                        <option value="Customer">Customer</option>
                        
                    </select>
                </div>

                <button type="submit" className="login-button">Register</button>
                <p style={{ textAlign: 'center', cursor: 'pointer', color: '#007bff' }} onClick={onBackToLogin}>
                    Already have an account? Login
                </p>
            </form>
        </div>
    );
};

export default Signup;