const apiUrl = import.meta.env.VITE_API_URL || '/api';

/**
 * Socket.IO origin. Falls back to the API origin, or the current page origin
 * when the app is served behind the same reverse proxy as the API.
 */
export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (apiUrl.startsWith('http') ? new URL(apiUrl).origin : window.location.origin);

let activeSocketId = null;

/**
 * The current tab sends its socket id with every API request. The API echoes it
 * in Socket.IO event metadata so this tab can avoid showing a duplicate toast
 * for an action it started itself.
 */
export function setActiveSocketId(socketId) {
  activeSocketId = socketId;
}

export function getActiveSocketId() {
  return activeSocketId;
}
