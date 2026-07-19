# ⚡ NexCode (Online Code Compiler)

A powerful, full-stack, enterprise-grade online code execution environment. Build, run, save, and share code seamlessly across multiple languages in a dynamic, multi-tab workspace.

## ✨ Features

* **Multi-Language Support:** Execute JavaScript, Python, and C++ via the Judge0 API.
* **Multi-File Workspaces:** Create, edit, and manage multiple file tabs within a single session.
* **Secure User Authentication:** JWT-based login and registration system with encrypted passwords.
* **Save & Load Snippets:** Persist your multi-tab workspace configurations to a MongoDB database.
* **Global Code Sharing:** Generate unique share links to instantly send your exact workspace state to others.
* **Custom I/O Streams:** Inject standard input (stdin) and read exact compiler outputs (stdout/stderr).
* **Performance Metrics:** Track execution time and memory consumption for every run.
* **Workspace Customization:** Toggle between multiple editor themes (Dark, Light, High Contrast).
* **Download & Copy Tools:** Download individual files to your local machine or copy console outputs with one click.
* **Responsive UI:** Built with Tailwind CSS v4 for a fluid, grid-based aesthetic.

---

## 🛠️ Tech Stack

**Frontend (Client)**
* React.js (Vite)
* Tailwind CSS v4
* Monaco Editor (VS Code's core editor)
* Lucide React (Icons)
* Axios

**Backend (Server)**
* Node.js & Express.js
* MongoDB & Mongoose (Database & Modeling)
* JSON Web Tokens (JWT) & bcryptjs (Authentication)
* Judge0 CE (RapidAPI Code Execution Engine)

---

## 🚀 Getting Started

Follow these steps to run the project locally on your machine.

### Prerequisites
* [Node.js](https://nodejs.org/) installed
* A local [MongoDB](https://www.mongodb.com/try/download/community) instance or a free MongoDB Atlas URI
* A free [RapidAPI account](https://rapidapi.com/) subscribed to the Judge0 CE API

### 1. Backend Setup

Open a terminal and navigate to the backend directory:
```bash
cd server
##Install dependencies:
```bash
npm install


##Create a .env file inside the /server directory and add the following variables:


PORT=5000
MONGODB_URI=mongodb://localhost:27017/compiler_db
JWT_SECRET=your_super_secret_jwt_string_here
JUDGE0_API_URL=[https://judge0-ce.p.rapidapi.com](https://judge0-ce.p.rapidapi.com)
 

 ##Start the backend development server:
 
 ```bash
 npm run dev

 ##Frontend Setup
Open a new terminal window and navigate to the frontend directory:

```bash
cd client

##Install dependencies:

```bash
npm install

##Start the Vite development server:

 ```bash
 npm run dev

## Launch

Open your browser and navigate to http://localhost:5173.


##Project Structure


P01_ONLINE_CODE_EDITOR/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── App.jsx             # Main IDE Component & UI Engine
│   │   ├── index.css           # Tailwind v4 directives
│   │   └── main.jsx            # React mounting point
│   ├── package.json
│   └── vite.config.js          # Vite + Tailwind v4 Compiler config
│
└── server/                     # Node.js Backend
    ├── middleware/
    │   └── auth.js             # JWT verification guards
    ├── models/
    │   ├── Snippet.js          # Multi-tab workspace schema
    │   └── User.js             # Encrypted user schema
    ├── routes/
    │   ├── auth.js             # Login/Register endpoints
    │   ├── compile.js          # Judge0 execution pipeline
    │   └── snippets.js         # Save, load, and share endpoints
    ├── server.js               # Express entry point
    └── package.json