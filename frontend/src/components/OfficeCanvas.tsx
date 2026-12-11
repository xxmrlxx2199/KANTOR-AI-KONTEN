import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  getDeskHitboxes,
  OFFICE_HEIGHT,
  OFFICE_WIDTH,
  renderOfficeScene,
} from '../canvas/pixelSprites';
import type { AgentDesk } from '../types/office';

interface OfficeCanvasProps {
  agents: AgentDesk[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
}

export const OfficeCanvas: React.FC<OfficeCanvasProps> = ({
  agents,
  selectedAgentId,
  onSelectAgent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);

  const hitboxes = useMemo(() => getDeskHitboxes(agents), [agents]);

  const hoveredAgent = useMemo(
    () => agents.find((a) => a.id === hoveredAgentId) ?? null,
    [agents, hoveredAgentId]
  );

  // Keep latest state in ref for smooth 60fps animation loop without restarting rAF
  const stateRef = useRef({ agents, selectedAgentId, hoveredAgentId });
  useEffect(() => {
    stateRef.current = { agents, selectedAgentId, hoveredAgentId };
  }, [agents, selectedAgentId, hoveredAgentId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const loop = () => {
      tick += 1;
      const { agents: currAgents, selectedAgentId: sel, hoveredAgentId: hov } =
        stateRef.current;
      renderOfficeScene(ctx, currAgents, sel, hov, tick);
      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animId);
  }, []);

  const getLogicalCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = OFFICE_WIDTH / rect.width;
    const scaleY = OFFICE_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const findHit = (x: number, y: number): string | null => {
    for (const box of hitboxes) {
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        return box.agentId;
      }
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getLogicalCoords(e);
    if (!coords) return;
    const hitId = findHit(coords.x, coords.y);
    if (hitId !== hoveredAgentId) {
      setHoveredAgentId(hitId);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getLogicalCoords(e);
    if (!coords) return;
    const hitId = findHit(coords.x, coords.y);
    if (hitId) {
      onSelectAgent(hitId);
    }
  };

  return (
    <div className="office-canvas-wrapper">
      <canvas
        ref={canvasRef}
        width={OFFICE_WIDTH}
        height={OFFICE_HEIGHT}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredAgentId(null)}
        onClick={handleClick}
        className={`office-canvas ${hoveredAgentId ? 'cursor-pointer' : ''}`}
        aria-label="Denah AI Video Motion Studio 2D Pixel Art"
      />

      {hoveredAgent && (
        <div className="canvas-hover-bar">
          <span className="hover-division">{hoveredAgent.divisionName}</span>
          <span className="hover-sep">•</span>
          <span className="hover-project">{hoveredAgent.projectName}</span>
          <span className="hover-sep">•</span>
          <span className={`hover-status status-${hoveredAgent.status}`}>
            {hoveredAgent.status.replace('_', ' ').toUpperCase()}
          </span>
          <span className="hover-hint">Klik meja kru untuk kirim brief, naskah, atau revisi</span>
        </div>
      )}
    </div>
  );
};
