import React from "react";
import type { ServerMessage } from "../types/game";

interface GameStatusProps {
  gameState: "connected" | "waiting" | "playing" | "ended";
  currentMessage?: ServerMessage | null;
  username: string;
  opponent?: string;
  yourSymbol?: "X" | "O";
  onFindGame: () => void;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  gameState,
  currentMessage,
  username,
  opponent,
  yourSymbol,
  onFindGame,
}) => {
  const renderStatus = () => {
    switch (gameState) {
      case "connected":
        return (
          <div className="status-connected">
            <h2>Welcome, {username}!</h2>
            <button onClick={onFindGame} className="find-game-btn">
              Find Game
            </button>
          </div>
        );

      case "waiting":
        return (
          <div className="status-waiting">
            <h2>Waiting for opponent...</h2>
            <div className="spinner"></div>
            <p>Searching for another player</p>
          </div>
        );

      case "playing":
        return (
          <div className="status-playing">
            <h2>Game in Progress</h2>
            <div className="game-info">
              <p>
                <strong>You:</strong> {username} ({yourSymbol})
              </p>
              <p>
                <strong>Opponent:</strong> {opponent}
              </p>
            </div>
          </div>
        );

      case "ended":
        if (currentMessage?.type === "game_end") {
          return (
            <div className="status-ended">
              <h2>Game Over!</h2>
              {currentMessage.winner ? (
                <p className={currentMessage.you_won ? "winner" : "loser"}>
                  {currentMessage.you_won
                    ? "You Won!"
                    : `${currentMessage.winner} Won`}
                </p>
              ) : (
                <p className="draw">Draw!</p>
              )}
              <button onClick={onFindGame} className="play-again-btn">
                Play Again
              </button>
            </div>
          );
        }
        break;

      default:
        return (
          <div className="status-disconnected">
            <h2>Welcome, {username}!</h2>
            <button onClick={onFindGame} className="find-game-btn">
              Find Game
            </button>
          </div>
        );
    }
  };

  return (
    <div className="game-status">
      {renderStatus()}

      {currentMessage?.type === "error" && (
        <div className="error-message">
          <p> {currentMessage.message}</p>
        </div>
      )}
    </div>
  );
};
