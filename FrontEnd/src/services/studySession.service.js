import { apiCall } from './api';

export const studySessionService = {
  startSession: async (setId, sessionType = "mixed") => {
    return await apiCall("/api/v1/study-sessions/start", {
      method: "POST",
      body: JSON.stringify({ setId, sessionType }),
    });
  },
  saveAnswer: async (sessionId, data) => {
    return await apiCall(`/api/v1/study-sessions/${sessionId}/answers`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  completeSession: async (sessionId) => {
    return await apiCall(`/api/v1/study-sessions/${sessionId}/complete`, {
      method: "POST",
    });
  }
};
