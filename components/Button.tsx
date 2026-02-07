
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'accent';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95";
  
  const variants = {
    primary: "bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-200",
    secondary: "bg-slate-800 hover:bg-slate-900 text-white shadow-lg shadow-slate-200",
    outline: "border-2 border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50",
    accent: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-200"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <i className="fa-solid fa-circle-notch animate-spin"></i>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
