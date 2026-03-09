const Button = ({ children, type = 'button', variant = 'primary', size = 'medium', fullWidth = false, disabled = false, onClick, className = '', ...props }) => {
  const baseClasses = "inline-flex items-center justify-center font-semibold rounded-full transition-all outline-none border-none cursor-pointer whitespace-nowrap select-none disabled:opacity-50 disabled:cursor-not-allowed";
  
  const sizeClasses = {
    small: "px-4 py-1.5 text-sm min-h-[32px]",
    medium: "px-5 py-2.5 text-[15px] min-h-[40px]",
    large: "px-6 py-3.5 text-[17px] min-h-[48px]",
  };

  const variantClasses = {
    primary: "bg-xBlue text-white hover:not(:disabled):bg-xDarkBlue",
    secondary: "bg-transparent text-[#0f1419] border border-[#eff3f4] hover:not(:disabled):bg-[#f7f9f9]",
    danger: "bg-[#f4212e] text-white hover:not(:disabled):bg-[#d6001c]",
    text: "bg-transparent text-xBlue px-2 py-1 hover:not(:disabled):bg-xBlue/10",
  };

  const classNames = [
    baseClasses, 
    sizeClasses[size], 
    variantClasses[variant], 
    fullWidth ? 'w-full' : '', 
    className
  ].filter(Boolean).join(' ');

  return (
    <button type={type} className={classNames} disabled={disabled} onClick={onClick} {...props}>
      {children}
    </button>
  );
};

export default Button;
