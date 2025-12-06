import React, { useState } from "react";

interface ConnectionFormProps {
  onConnect: (serverUrl: string, username: string) => void;
  isConnecting: boolean;
}

export const ConnectionForm: React.FC<ConnectionFormProps> = ({
  onConnect,
  isConnecting,
}) => {
  const [serverUrl, setServerUrl] = useState("localhost:8765");
  const [username, setUsername] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && serverUrl.trim()) {
      onConnect(serverUrl, username.trim());
    }
  };

  return (
    <div className="connection-form">
      <h1>Tic-Tac-Toe</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="server">Server Address:</label>
          <input
            id="server"
            type="text"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="localhost:8765"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
        </div>

        <button type="submit" disabled={isConnecting}>
          {isConnecting ? "Connecting..." : "Connect"}
        </button>
      </form>
    </div>
  );
};
