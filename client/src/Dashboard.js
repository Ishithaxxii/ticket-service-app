import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode'; // Helps us read the role from the token

const Dashboard = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState('');
    const [selectedTicket, setSelectedTicket] = useState(null); // Stores the ticket object to show in the modal
    
    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decoded = jwtDecode(token);
            setUserRole(decoded.role); // e.g., 'Manager' or 'Customer'
            fetchTickets(decoded.role, token);
        }
    }, []); 

    const fetchTickets = async (role, token) => {
        try {
            // Managers hit a different endpoint than Customers
            const endpoint = role === 'Manager' 
                ? 'http://localhost:5000/tickets/admin/all' 
                : 'http://localhost:5000/tickets/my-tickets';

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTickets(response.data);
            setLoading(false);
        } catch (err) {
            console.error("Fetch error", err);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (ticketId, currentStatus) => {
    // Determine the next status (e.g., if open, make it closed)
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';

    try {
        const token = localStorage.getItem('token');
        await axios.put('http://localhost:5000/tickets/status', 
            { ticket_id: ticketId, status: newStatus },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        
        // Refresh the list so the UI updates
        fetchTickets(userRole, token);
    } 
    catch (err) {
        alert("Failed to update status");
     }
    };

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/tickets/create', 
                { title, description },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setTitle(''); setDescription(''); setShowModal(false);
            fetchTickets(userRole, token);
        } catch (err) { alert("Failed to create ticket"); }
    };

    

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>{userRole === 'Manager' ? 'All System Tickets' : 'My Support Tickets'}</h2>
                
                {/* Only Customers see the Create button */}
                {userRole !== 'Manager' && (
                    <button onClick={() => setShowModal(true)} style={createButtonStyle}>
                        + Create New Ticket
                    </button>
                )}
            </div>

            {/* --- VIEW DETAILS MODAL --- */}
            {selectedTicket && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3>Ticket Details</h3>
                        <hr />
                        <p><strong>Subject:</strong> {selectedTicket.title}</p>
                        <p><strong>Customer:</strong> {selectedTicket.customer_name}</p>
                        <p><strong>Description:</strong></p>
                        <div style={descriptionBoxStyle}>
                            {selectedTicket.description}
                        </div>
                        <p><strong>Status:</strong> {selectedTicket.status}</p>
                        
                        <button 
                            onClick={() => setSelectedTicket(null)} 
                            style={cancelButtonStyle}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {loading ? <p>Loading...</p> : (
                <table border="1" cellPadding="10" style={tableStyle}>
                    <thead>
                        <tr style={{ backgroundColor: '#f2f2f2' }}>
                            <th>ID</th>
                            <th>Title</th>
                            {userRole === 'Manager' && <th>Customer</th>}
                            <th>Status</th>
                            <th>Created At</th>
                            {userRole === 'Manager' && <th>Actions</th>} {/* New Header */}
                        </tr>
                    </thead>

                    <tbody>
                    {tickets.map(ticket => (
                        <tr key={ticket.id}>
                            <td>{ticket.id}</td>
                            <td>{ticket.title}</td>
                            {userRole === 'Manager' && <td>{ticket.customer_name}</td>}
                            <td>
                                <span style={statusBadge(ticket.status)}>{ticket.status}</span>
                            </td>
                            <td>{new Date(ticket.created_at).toLocaleDateString()}</td>
            
                            {/* Manager Action Button */}
                            {userRole === 'Manager' && (
                                <td>
                                    <button 
                                        onClick={() => setSelectedTicket(ticket)}
                                        style={viewButtonStyle}
                                    >
                                        View
                                    </button>
                                    <button 
                                        onClick={() => handleStatusUpdate(ticket.id, ticket.status)}
                                        style={ticket.status === 'open' ? resolveButtonStyle : openButtonStyle}
                                    >
                                        {ticket.status === 'open' ? 'Close' : 'Re-open'}
                                    </button>
                                </td>
                            )}
                         </tr>
                        ))}
                    </tbody>

                </table>
            )}

            {/* Modal Logic remains the same as previous step... */}
            {showModal && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3>Create New Ticket</h3>
                        <form onSubmit={handleCreateTicket}>
                            <input style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Subject" required />
                            <textarea style={{ ...inputStyle, height: '80px' }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" required />
                            <button type="submit" style={saveButtonStyle}>Submit</button>
                            <button type="button" onClick={() => setShowModal(false)} style={cancelButtonStyle}>Cancel</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- STYLING HELPERS ---
const tableStyle = { width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '10px' };
const createButtonStyle = { padding: '10px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const statusBadge = (status) => ({
    padding: '4px 8px', borderRadius: '4px', fontSize: '12px',
    backgroundColor: status === 'open' ? '#ffc107' : '#17a2b8',
    color: 'black'
});
// (Include modalOverlayStyle, modalContentStyle, etc., from the previous code block here)
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' };
const modalContentStyle = { background: 'white', padding: '20px', borderRadius: '8px', width: '400px' };
const inputStyle = { width: '100%', padding: '8px', marginTop: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' };
const saveButtonStyle = { backgroundColor: '#007bff', color: 'white', padding: '10px', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '10px', marginRight: '5px' };
const cancelButtonStyle = { backgroundColor: '#6c757d', color: 'white', padding: '10px', border: 'none', borderRadius: '4px', cursor: 'pointer' };

const resolveButtonStyle = {
    padding: '5px 10px',
    backgroundColor: '#dc3545', // Red
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
};

const openButtonStyle = {
    padding: '5px 10px',
    backgroundColor: '#17a2b8', // Blue/Teal
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
};

const viewButtonStyle = {
    padding: '5px 10px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '5px'
};

const descriptionBoxStyle = {
    background: '#f8f9fa',
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #ddd',
    minHeight: '60px',
    marginBottom: '15px',
    whiteSpace: 'pre-wrap' // Keeps the formatting/line breaks from the user
};

export default Dashboard;