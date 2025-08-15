import React, { forwardRef } from "react";

interface GameCanvasProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  style?: React.CSSProperties;
}

const GameCanvas = forwardRef<HTMLDivElement, GameCanvasProps>(
  ({ children, className = "", onClick, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`game-canvas ${className}`}
        onClick={onClick}
        style={style}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GameCanvas.displayName = "GameCanvas";

export default GameCanvas;
