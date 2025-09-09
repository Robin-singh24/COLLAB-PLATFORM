import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import ShareModal from "../components/ShareModal";
import { useAuth } from "../context/AuthContext";

const socket: Socket = io("http://localhost:4000");

const Editor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [version, setVersion] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    socket.emit("joinDoc", id);

    socket.on("docUpdate", (data) => {
      setContent(data.content);
      setVersion(data.versionCount);
    });

    return () => {
      socket.off("docUpdate");
    };
  }, [id]);

  const handleChange = (newContent: string) => {
    setContent(newContent);
    if (id && user) {
      socket.emit("editDoc", {
        docId: id, // ✅ always string
        content: newContent,
        userId: user.id,
      });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <header className="sticky top-0 z-10 backdrop-blur-sm bg-white/80 border-b border-border shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => navigate('/dashboard')}
              className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center hover:bg-primary/20 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>
            <h1 className="text-xl font-bold">Document Editor</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-primary/5 px-3 py-1 rounded-full text-xs">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
              <span className="text-muted-foreground">Version: {version}</span>
            </div>
            <button
              onClick={() => setIsShareOpen(true)}
              className="btn btn-primary px-4 py-2 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                <polyline points="16 6 12 2 8 6"/>
                <line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
              Share
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-5xl mx-auto w-full">
        <div className="card h-full overflow-hidden">
          <textarea
            className="w-full h-full p-6 focus:outline-none resize-none bg-transparent"
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Start typing your document here..."
          />
        </div>
      </main>

      <ShareModal
        docId={id || ""}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </div>
  );
};

export default Editor;
