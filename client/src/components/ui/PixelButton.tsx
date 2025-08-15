import React, { forwardRef } from "react";

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  size?: "small" | "medium" | "large";
  children: React.ReactNode;
}

const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  ({ variant = "primary", size = "medium", className = "", children, ...props }, ref) => {
    const baseClasses = "pixel-button";
    const variantClasses = {
      primary: "pixel-button-primary",
      secondary: "pixel-button-secondary", 
      danger: "pixel-button-danger"
    };
    const sizeClasses = {
      small: "pixel-button-small",
      medium: "pixel-button-medium",
      large: "pixel-button-large"
    };

    const buttonClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

    return (
      <button
        ref={ref}
        className={buttonClasses}
        {...props}
      >
        {children}
      </button>
    );
  }
);

PixelButton.displayName = "PixelButton";

export default PixelButton;