import { useState, useEffect } from "react";
import { useSocket } from "./hooks/useSocket";
import { ConnectionForm } from "./components/ConnectionForm";
import { GameBoard } from "./components/GameBoard";
import { Chat } from "./components/Chat";
import { GameStatus } from "./components/GameStatus";
import { Stats } from "./components/Stats";
import type { ChatMessage, ServerMessage } from "./types/game";
import "./App.css";

type GameState = "disconnected" | "connected" | "waiting" | "playing" | "ended";

function App() {
  const [serverUrl, setServerUrl] = useState("");
  const [pendingUsername, setPendingUsername] = useState<string>("");
  const [gameState, setGameState] = useState<GameState>("disconnected");
  const [board, setBoard] = useState<string[][]>([
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ]);
  const [isYourTurn, setIsYourTurn] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [opponent, setOpponent] = useState<string>("");
  const [yourSymbol, setYourSymbol] = useState<"X" | "O">("X");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState<ServerMessage | null>(
    null
  );
  const [stats, setStats] = useState<ServerMessage["stats"]>();

  const {
    connectionState,
    lastMessage,
    setUsername,
    findGame,
    makeMove,
    sendChatMessage,
    getStats,
  } = useSocket(serverUrl);

  console.log("gameState:", gameState);

  // handle sending username when connection is established
  useEffect(() => {
    if (connectionState.connected && pendingUsername) {
      console.log("Connection established, sending username:", pendingUsername);
      setUsername(pendingUsername);
      setPendingUsername(""); // Clear pending username
    }
  }, [connectionState.connected, pendingUsername, setUsername]);

  const handleConnect = (url: string, username: string) => {
    setServerUrl(url);
    setGameState("connected");
    // Store username locally, will be sent when connection is established
    setPendingUsername(username);
  };

  const handleFindGame = () => {
    if (connectionState.connected) {
      findGame();
      setGameState("waiting");
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (isYourTurn && !gameOver) {
      makeMove(row, col);
    }
  };

  const handleSendChatMessage = (message: string) => {
    if (gameState === "playing") {
      sendChatMessage(message);
    }
  };

  const handleGetStats = () => {
    getStats();
  };

  // Handle server messages
  useEffect(() => {
    if (!lastMessage) return;

    setCurrentMessage(lastMessage);

    switch (lastMessage.type) {
      case "welcome":
        console.log("Connected to server:", lastMessage.message);
        break;

      case "waiting":
        setGameState("waiting");
        break;

      case "game_start":
        setGameState("playing");
        setBoard(
          lastMessage.board || [
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
          ]
        );
        setIsYourTurn(lastMessage.your_turn || false);
        setOpponent(lastMessage.opponent || "Anonymous");
        setYourSymbol(lastMessage.your_symbol || "X");
        setGameOver(false);
        setChatMessages([]);
        break;

      case "game_update":
        console.log("Game update received:", lastMessage);
        console.log("Board from server:", lastMessage.board);
        setBoard(
          lastMessage.board || [
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
          ]
        );
        setIsYourTurn(lastMessage.your_turn || false);
        setGameOver(lastMessage.game_over || false);
        break;

      case "game_end":
        setGameState("ended");
        setGameOver(true);
        setIsYourTurn(false);
        if (lastMessage.final_board) {
          setBoard(lastMessage.final_board);
        }
        break;

      case "chat_message":
        if (
          lastMessage.username &&
          lastMessage.message &&
          lastMessage.timestamp
        ) {
          const newMessage: ChatMessage = {
            username: lastMessage.username,
            message: lastMessage.message,
            timestamp: lastMessage.timestamp,
          };
          setChatMessages((prev) => [...prev, newMessage]);
        }
        break;

      case "opponent_disconnected":
        setGameState("connected");
        setGameOver(true);
        break;

      case "stats":
        if (lastMessage.stats) {
          setStats(lastMessage.stats);
        }
        break;

      case "error":
        console.error("Server error:", lastMessage.message);
        break;
    }
  }, [lastMessage]);

  // Reset game state when disconnected (only if we had an established connection)
  useEffect(() => {
    if (
      !connectionState.connected &&
      (gameState === "waiting" || gameState === "playing")
    ) {
      setGameState("disconnected");
      setBoard([
        ["", "", ""],
        ["", "", ""],
        ["", "", ""],
      ]);
      setIsYourTurn(false);
      setGameOver(false);
      setChatMessages([]);
    }
  }, [connectionState.connected, gameState]);

  if (gameState === "disconnected") {
    return (
      <div className="app">
        <ConnectionForm onConnect={handleConnect} isConnecting={false} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="game-container">
        <div className="left-panel">
          <GameStatus
            gameState={gameState}
            currentMessage={currentMessage}
            username={pendingUsername || connectionState.username}
            opponent={opponent}
            yourSymbol={yourSymbol}
            onFindGame={handleFindGame}
          />

          {(gameState === "playing" || gameState === "ended") && (
            <GameBoard
              board={board}
              onCellClick={handleCellClick}
              isYourTurn={isYourTurn}
              gameOver={gameOver}
            />
          )}
        </div>

        <div className="right-panel">
          <Chat
            messages={chatMessages}
            onSendMessage={handleSendChatMessage}
            disabled={gameState !== "playing"}
          />

          <Stats stats={stats} onRefresh={handleGetStats} />
        </div>
      </div>
    </div>
  );
}

export default App;
