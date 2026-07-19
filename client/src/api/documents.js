import api from "./axios";

export const getMyDocuments = () => api.get("/documents").then((res) => res.data);

export const getDocument = (documentId) =>
  api.get(`/documents/${documentId}`).then((res) => res.data);

export const createDocument = (title, content) =>
  api.post("/documents", { title, ...(content !== undefined && { content }) }).then((res) => res.data);

export const updateDocument = (documentId, updates) =>
  api.patch(`/documents/${documentId}`, updates).then((res) => res.data);

export const deleteDocument = (documentId) => api.delete(`/documents/${documentId}`);
