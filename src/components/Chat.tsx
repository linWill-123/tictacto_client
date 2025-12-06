import React, { useState } from "react";
import type { ChatMessage } from "../types/game";

interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const Chat: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  disabled = false,
}) => {
  const [inputMessage, setInputMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim() && !disabled) {
      onSendMessage(inputMessage.trim());
      setInputMessage("");
    }
  };

  return (
    <div className="chat">
      <div className="chat-header">
        <h3>Chat</h3>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <p className="no-messages">No messages yet...</p>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className="chat-message">
              <span className="chat-timestamp">{msg.timestamp}</span>
              <span className="chat-username">{msg.username}:</span>
              <span className="chat-text">{msg.message}</span>
            </div>
          ))
        )}
      </div>

      <form className="chat-input" onSubmit={handleSubmit}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={disabled ? "You are not in game" : "Type a message..."}
          disabled={disabled}
        />
        <button type="submit" disabled={disabled || !inputMessage.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};
