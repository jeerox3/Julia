import React from "react";
import { cn } from "../../lib/utils";

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "success" | "danger";
  size?: "small" | "medium" | "large";
  children: React.ReactNode;
}

const PixelButton: React.FC<PixelButtonProps> = ({
  variant = "primary",
  size = "medium",
  className,
  children,
  disabled,
  ...props
}) => {
  const baseClasses = "pixel-button";
  const variantClasses = {
    primary: "pixel-button-primary",
    secondary: "pixel-button-secondary", 
    success: "pixel-button-success",
    danger: "pixel-button-danger"
  };
  const sizeClasses = {
    small: "pixel-button-small",
    medium: "pixel-button-medium",
    large: "pixel-button-large"
  };

  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabled && "pixel-button-disabled",
        className
      )}
      disabled={disabled}
      {...props}
    >
      <span className="pixel-button-content">
        {children}
      </span>
    </button>
  );
};

export default PixelButton;
