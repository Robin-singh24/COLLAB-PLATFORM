import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

interface Document {
  id: string;
  title: string;
  updatedAt: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await axiosInstance.get("/documents");
        setDocuments(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-sm bg-white/80 border-b border-border shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center">
              <span className="text-xl">📂</span>
            </div>
            <h1 className="text-xl font-bold">Collab Platform</h1>
          </div>
          <div className="flex items-center gap-4"> 
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium">
                {user?.displayName?.charAt(0) || user?.email?.charAt(0) || '?'}
              </div>
              <span className="text-sm text-muted-foreground hidden md:inline-block">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-destructive px-3 py-1 text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="p-6 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold">Your Documents</h2>
            <p className="text-muted-foreground text-sm mt-1">Create, edit and collaborate on documents</p>
          </div>
          <button
            onClick={() => navigate("/editor/new")}
            className="btn btn-primary px-4 py-2 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            New Document
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin h-8 w-8 border-4 border-primary/20 border-t-primary rounded-full"></div>
          </div>
        ) : documents.length === 0 ? (
          <div className="card p-12 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">📄</span>
            </div>
            <h3 className="text-lg font-medium mb-2">No documents yet</h3>
            <p className="text-muted-foreground mb-6">Create your first document to get started</p>
            <button
              onClick={() => navigate("/editor/new")}
              className="btn btn-primary px-4 py-2 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Create Document
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <li
                key={doc.id}
                onClick={() => navigate(`/editor/${doc.id}`)}
                className="card card-hover p-5 cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-lg group-hover:text-primary transition-colors">{doc.title || 'Untitled Document'}</h3>
                  </div>
                  <div className="h-8 w-8 bg-primary/5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                      <polyline points="15 3 21 3 21 9"/>
                      <line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Last updated: {new Date(doc.updatedAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
