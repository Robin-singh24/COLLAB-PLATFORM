import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

interface ShareModalProps {
  docId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface SharedUser {
  user: {
    id: string;
    email: string;
    displayName: string;
  };
  role: "editor" | "viewer";
}

const ShareModal: React.FC<ShareModalProps> = ({ docId, isOpen, onClose }) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("viewer");
  const [shares, setShares] = useState<SharedUser[]>([]);

  // Fetch existing shares
  useEffect(() => {
    if (!isOpen) return;
    const fetchShares = async () => {
      try {
        const res = await axiosInstance.get(`/documents/${docId}/shares`);
        setShares(res.data.shares);
      } catch (err) {
        console.error("Error fetching shares", err);
      }
    };
    fetchShares();
  }, [isOpen, docId]);

  // Add a new share
  const handleShare = async () => {
    try {
      await axiosInstance.post(`/documents/${docId}/share`, { email, role });
      setEmail("");
      setRole("viewer");
      // refresh list
      const res = await axiosInstance.get(`/documents/${docId}/shares`);
      setShares(res.data.shares);
    } catch (err) {
      console.error("Error sharing document", err);
      alert("Failed to share document");
    }
  };

  // Remove share
  const handleRemove = async (userId: string) => {
    try {
      await axiosInstance.delete(`/documents/${docId}/share/${userId}`);
      setShares(shares.filter((s) => s.user.id !== userId));
    } catch (err) {
      console.error("Error removing share", err);
      alert("Failed to remove share");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="card w-full max-w-md p-6 animate-in fade-in-50 zoom-in-95 duration-200">
        <div className="flex items-center space-x-2 mb-6">
          <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
              <polyline points="16 6 12 2 8 6"/>
              <line x1="12" y1="2" x2="12" y2="15"/>
            </svg>
          </div>
          <h3 className="text-xl font-semibold">Share Document</h3>
        </div>

        {/* New Share Form */}
        <div className="space-y-4 mb-6">
          <div className="space-y-2">
            <label htmlFor="share-email" className="text-sm font-medium">Add people</label>
            <div className="flex gap-2">
              <input
                id="share-email"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input flex-1"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "editor" | "viewer")}
                className="input w-24"
                aria-label="Permission role"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
              <button
                onClick={handleShare}
                className="btn btn-primary px-3 py-2 flex items-center justify-center"
                aria-label="Add user"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-4 mb-4">
          <h4 className="text-sm font-medium mb-3">People with access</h4>
          {shares.length === 0 ? (
            <div className="text-sm text-muted-foreground py-4 text-center bg-muted/30 rounded-md">
              No one has access yet
            </div>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {shares.map((s) => (
                <li
                  key={s.user.id}
                  className="flex justify-between items-center border border-border rounded-md px-3 py-2 group hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium">
                      {s.user.displayName?.charAt(0) || s.user.email?.charAt(0) || '?'}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{s.user.displayName || s.user.email}</div>
                      <div className="text-xs text-muted-foreground capitalize">{s.role}</div>
                    </div>
                  </div>
                  <button
                    className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleRemove(s.user.id)}
                    aria-label="Remove user"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="btn btn-secondary px-4 py-2"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
