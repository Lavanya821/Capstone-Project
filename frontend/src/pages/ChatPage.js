import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { connectWebSocket, subscribeToRoom, sendMessage, disconnectWebSocket } from '../services/websocket';
import './ChatPage.css';

export default function ChatPage() {
  const { roomId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms]         = useState([]);
  const [messages, setMessages]   = useState([]);
  const [newMsg, setNewMsg]       = useState('');
  const [connected, setConnected] = useState(false);
  const [newRoom, setNewRoom]     = useState('');
  const [creating, setCreating]   = useState(false);
  const messagesEndRef = useRef(null);

  // Load rooms
  useEffect(() => {
    chatApi.getRooms().then(r => setRooms(r.data)).catch(() => setRooms([]));
  }, []);

  // Connect WebSocket
  useEffect(() => {
    connectWebSocket(token, () => setConnected(true));
    return () => disconnectWebSocket();
  }, [token]);

  // Subscribe to room
  useEffect(() => {
    if (!roomId) return;
    chatApi.getMessages(roomId).then(r => setMessages(r.data)).catch(() => setMessages([]));
    if (connected) {
      subscribeToRoom(roomId, (msg) => setMessages(prev => [...prev, msg]));
    }
  }, [roomId, connected]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !roomId) return;
    sendMessage(roomId, { content: newMsg, senderId: user.id, senderName: user.username });
    setNewMsg('');
  };

  const createRoom = async (e) => {
    e.preventDefault();
    if (!newRoom.trim()) return;
    setCreating(true);
    try {
      const { data } = await chatApi.createRoom({ name: newRoom });
      setRooms(r => [...r, data]);
      setNewRoom('');
      navigate(`/chat/${data.id}`);
    } catch { } finally { setCreating(false); }
  };

  const activeRoom = rooms.find(r => String(r.id) === String(roomId));

  return (
    <div className="chat-page fade-in">
      {/* Rooms Sidebar */}
      <aside className="rooms-sidebar">
        <div className="rooms-header">
          <h3>💬 Chat Rooms</h3>
          <span className={`conn-dot ${connected ? 'online' : 'offline'}`} title={connected ? 'Connected' : 'Connecting…'} />
        </div>

        <div className="rooms-list">
          {rooms.map(r => (
            <button
              key={r.id}
              className={`room-item ${String(r.id) === String(roomId) ? 'active' : ''}`}
              onClick={() => navigate(`/chat/${r.id}`)}
            >
              <span className="room-hash">#</span>
              <span className="room-name">{r.name}</span>
              {r.unread > 0 && <span className="room-unread">{r.unread}</span>}
            </button>
          ))}
        </div>

        <form onSubmit={createRoom} className="create-room-form">
          <input value={newRoom} onChange={e => setNewRoom(e.target.value)}
            className="form-input" placeholder="New room name…" style={{fontSize:'0.82rem'}} />
          <button type="submit" className="btn btn-primary btn-sm" disabled={creating} style={{width:'100%'}}>
            + Create
          </button>
        </form>
      </aside>

      {/* Chat Area */}
      {roomId ? (
        <div className="chat-area">
          <div className="chat-header">
            <span className="chat-room-name"># {activeRoom?.name || roomId}</span>
            <span className="chat-members">{activeRoom?.memberCount || 0} members</span>
          </div>

          <div className="messages-list">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`message ${msg.senderName === user.username ? 'own' : ''}`}>
                  <div className="msg-avatar">{msg.senderName?.[0]?.toUpperCase()}</div>
                  <div className="msg-content">
                    <div className="msg-header">
                      <span className="msg-sender">{msg.senderName}</span>
                      <span className="msg-time">{new Date(msg.timestamp || Date.now()).toLocaleTimeString()}</span>
                    </div>
                    <div className="msg-bubble">{msg.content}</div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={send} className="message-form">
            <input value={newMsg} onChange={e => setNewMsg(e.target.value)}
              className="form-input" placeholder={`Message #${activeRoom?.name || roomId}…`} />
            <button type="submit" className="btn btn-primary" disabled={!newMsg.trim()}>Send ↑</button>
          </form>
        </div>
      ) : (
        <div className="chat-welcome">
          <div className="welcome-icon">💬</div>
          <h2>Welcome to Chat</h2>
          <p>Select a room or create one to start chatting</p>
        </div>
      )}
    </div>
  );
}
