import React from "react";

interface GameBoardProps {
  board: string[][];
  onCellClick: (row: number, col: number) => void;
  isYourTurn: boolean;
  gameOver: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  onCellClick,
  isYourTurn,
  gameOver,
}) => {
  console.log("GameBoard rendered with board:", board);

  const handleCellClick = (row: number, col: number) => {
    if (board[row][col] === "" && isYourTurn && !gameOver) {
      onCellClick(row, col);
    }
  };

  return (
    <div className="game-board">
      <div className="board">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="board-row">
            {row.map((cell, colIndex) => (
              <button
                key={`${rowIndex}-${colIndex}`}
                className={`cell ${cell ? "filled" : ""} ${
                  isYourTurn && !gameOver ? "clickable" : ""
                }`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                disabled={cell !== "" || !isYourTurn || gameOver}
              >
                {cell}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="game-status">
        {gameOver ? (
          <span className="game-over">Game Over</span>
        ) : (
          <span className={isYourTurn ? "your-turn" : "opponent-turn"}>
            {isYourTurn ? "Your turn" : "Opponent's turn"}
          </span>
        )}
      </div>
    </div>
  );
};
