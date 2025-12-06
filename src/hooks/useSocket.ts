import { useEffect, useRef, useState } from "react";
import type {
  ServerMessage,
  ClientMessage,
  ConnectionState,
} from "../types/game";

export const useSocket = (serverUrl: string) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    connected: false,
    clientId: null,
    username: "",
  });

  const [lastMessage, setLastMessage] = useState<ServerMessage | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!serverUrl) return;

    // Create raw WebSocket connection since the Python server uses raw sockets
    const connectToServer = () => {
      try {
        // Create WebSocket connection to server
        const ws = new WebSocket(`ws://${serverUrl}`);

        ws.onopen = () => {
          console.log("Connected to server");
          setConnectionState((prev) => ({ ...prev, connected: true }));
          // If we have a username stored, send it now
          if (connectionState.username) {
            setTimeout(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "set_username",
                    username: connectionState.username,
                  })
                );
              }
            }, 100); // Small delay to ensure connection is fully established
          }
        };

        ws.onmessage = (event) => {
          try {
            const message: ServerMessage = JSON.parse(event.data);
            console.log("Received message:", message);
            setLastMessage(message);

            if (message.type === "welcome" && message.client_id) {
              setConnectionState((prev) => ({
                ...prev,
                clientId: message.client_id!,
              }));
            }
          } catch (error) {
            console.error("Error parsing message:", error);
          }
        };

        ws.onclose = () => {
          console.log("Disconnected from server");
          setConnectionState((prev) => ({
            ...prev,
            connected: false,
            clientId: null,
          }));
        };

        ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          setConnectionState((prev) => ({ ...prev, connected: false }));
        };

        socketRef.current = ws;
      } catch (error) {
        console.error("Failed to connect:", error);
        setConnectionState((prev) => ({ ...prev, connected: false }));
      }
    };

    connectToServer();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [serverUrl]);

  const sendMessage = (message: ClientMessage) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      console.log("Sending message:", message);
      socketRef.current.send(JSON.stringify(message));
      return true;
    } else {
      console.warn("WebSocket not connected, cannot send message:", message);
      return false;
    }
  };

  const setUsername = (username: string) => {
    setConnectionState((prev) => ({ ...prev, username }));
    // Only send if connected
    if (connectionState.connected) {
      sendMessage({ type: "set_username", username });
    }
  };

  const findGame = () => {
    if (connectionState.connected) {
      sendMessage({ type: "find_game" });
    }
  };

  const makeMove = (row: number, col: number) => {
    if (connectionState.connected) {
      sendMessage({ type: "make_move", row, col });
    }
  };

  const sendChatMessage = (message: string) => {
    if (connectionState.connected) {
      sendMessage({ type: "chat_message", message });
    }
  };

  const getStats = () => {
    if (connectionState.connected) {
      sendMessage({ type: "get_stats" });
    }
  };

  return {
    connectionState,
    lastMessage,
    sendMessage,
    setUsername,
    findGame,
    makeMove,
    sendChatMessage,
    getStats,
  };
};
