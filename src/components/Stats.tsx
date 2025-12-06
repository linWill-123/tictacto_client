import React from "react";
import type { ServerMessage } from "../types/game";

interface StatsProps {
  stats?: ServerMessage["stats"];
  onRefresh: () => void;
}

export const Stats: React.FC<StatsProps> = ({ stats, onRefresh }) => {
  return (
    <div className="stats">
      <div className="stats-header">
        <h3>Server Statistics</h3>
        <button onClick={onRefresh} className="refresh-btn">
          Refresh
        </button>
      </div>

      {stats ? (
        <div>
          <div className="stat-item">
            <span className="stat-label">Total Connections:</span>
            <span className="stat-value">{stats.total_connections}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Active Connections:</span>
            <span className="stat-value">{stats.active_connections}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Total Games:</span>
            <span className="stat-value">{stats.total_games}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Completed Games:</span>
            <span className="stat-value">{stats.completed_games}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Active Games:</span>
            <span className="stat-value">{stats.active_games}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Waiting Players:</span>
            <span className="stat-value">{stats.waiting_players}</span>
          </div>
        </div>
      ) : (
        <p>Loading stats...</p>
      )}
    </div>
  );
};
