// src/types/document.ts

// Represents a document in the system
export interface Document {
  lastEdited: ReactNode;
  id: number | string;
  title: string;
  content: string;
  versionCount: number;
  ownerId: number;
  createdAt: string;   // ISO datetime string
  updatedAt: string;   // ISO datetime string
}

// Represents a specific version (snapshot) of a document
export interface Version {
  id: number;
  docId: number;
  content?: string;          // for real-time edits stored in DB
  snapShot?: string;         // for saved snapshot versions (converted from Buffer)
  createdAt: string;         // ISO datetime string
  createdBy?: number;        // user ID of who created the version
}
