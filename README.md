# 🎫 Enterprise IT Support Ticket System
A professional-grade Desktop Application built with the **PERN/MERN stack** logic, packaged inside **Electron**. This system allows customers to submit technical issues and managers to oversee and resolve them in real-time.

## 🚀 Features
- **Cross-Platform Desktop App**: Runs as a native window using Electron.
- **Role-Based Access Control (RBAC)**: Distinct interfaces and permissions for 'Managers' and 'Customers'.
- **Secure Authentication**: JWT (JSON Web Tokens) for session management and Bcrypt for password hashing.
- **Real-time CRUD**: Create, Read, and Update tickets with immediate UI feedback.
- **Relational Database**: Managed with MySQL to ensure data integrity and complex relationships.

## 🛠️ Tech Stack
- **Frontend**: React.js, Axios, JWT-Decode
- **Desktop Shell**: Electron
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Security**: Bcrypt.js, JSON Web Tokens

## 🏗️ Architecture
- **Client**: A React Single Page Application (SPA) that communicates with the API via REST.
- **Server**: A Node.js API that handles authentication middleware and database queries.
- **Database**: A relational schema storing Users and Tickets with Foreign Key constraints.

## 📸 Screenshots
![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server

### Installation
1. **Clone the repo**
   ```bash
   git clone [https://github.com/Ishithaxxii/ticket-service-app.git](https://github.com/Ishithaxxii/ticket-service-app.git)