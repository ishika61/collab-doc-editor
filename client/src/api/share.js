import api from "./axios";

export const getSharedWithMe = () => api.get("/share/shared-with-me").then((res) => res.data);

export const shareDocument = (documentId, email) =>
  api.post(`/share/${documentId}`, { email }).then((res) => res.data);
