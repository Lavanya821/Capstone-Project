import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let stompClient = null;
let subscribers = {};

export const connectWebSocket = (token, onConnect) => {
  stompClient = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    onConnect: () => {
      console.log('WebSocket connected');
      if (onConnect) onConnect();
    },
    onDisconnect: () => console.log('WebSocket disconnected'),
    onStompError: (frame) => console.error('STOMP error', frame),
  });
  stompClient.activate();
};

export const disconnectWebSocket = () => {
  if (stompClient?.active) stompClient.deactivate();
  subscribers = {};
};

export const subscribeToRoom = (roomId, callback) => {
  if (!stompClient?.active) return;
  const sub = stompClient.subscribe(`/topic/room/${roomId}`, (msg) => {
    callback(JSON.parse(msg.body));
  });
  subscribers[roomId] = sub;
  return sub;
};

export const unsubscribeFromRoom = (roomId) => {
  if (subscribers[roomId]) {
    subscribers[roomId].unsubscribe();
    delete subscribers[roomId];
  }
};

export const sendMessage = (roomId, message) => {
  if (!stompClient?.active) return;
  stompClient.publish({
    destination: `/app/chat/${roomId}`,
    body: JSON.stringify(message),
  });
};

export const subscribeToNotifications = (userId, callback) => {
  if (!stompClient?.active) return;
  return stompClient.subscribe(`/user/${userId}/notifications`, (msg) => {
    callback(JSON.parse(msg.body));
  });
};
