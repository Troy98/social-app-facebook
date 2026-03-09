import { useState } from 'react';

const Input = ({ label, type = 'text', name, value, onChange, placeholder, error, required = false, disabled = false, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="w-full mb-6">
      {label && (
        <label htmlFor={name} className="block text-[15px] font-bold text-[#0f1419] mb-2 leading-none">
          {label} {required && <span className="text-[#f4212e]">*</span>}
        </label>
      )}
      <div className={`relative border rounded bg-white transition-all duration-150 ${error ? 'border-[#f4212e]' : isFocused ? 'border-xBlue shadow-[0_0_0_1px_#1d9bf0]' : 'border-[#cfd9de] hover:border-[#0f1419]'}`}>
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full px-4 py-3.5 text-[15px] text-[#0f1419] bg-transparent border-none outline-none placeholder:text-[#536471] disabled:opacity-60 disabled:cursor-not-allowed"
          {...props}
        />
      </div>
      {error && <span className="block mt-1 text-sm text-[#f4212e]">{error}</span>}
    </div>
  );
};

export default Input;
