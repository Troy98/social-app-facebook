import { getAllUsers } from '../services/userService';
import { useState, useEffect, useRef, useCallback } from 'react';

const MentionInput = ({ value, onChange, placeholder, className, onSubmit, disabled }) => {
  const inputRef = useRef(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const dropdownRef = useRef(null);
  const [mentionStart, setMentionStart] = useState(-1);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();
        console.log('[MentionInput] Raw getAllUsers response:', JSON.stringify(data, null, 2));
        let users = [];
        if (Array.isArray(data)) {
          users = data;
        } else if (data?.users && Array.isArray(data.users)) {
          users = data.users;
        } else if (data?.list && Array.isArray(data.list)) {
          users = data.list;
        } else if (data?.data && Array.isArray(data.data)) {
          users = data.data;
        } else if (data?.suggestions && Array.isArray(data.suggestions)) {
          users = data.suggestions;
        } else {
          const possibleKeys = Object.keys(data || {});
          console.log('[MentionInput] Available keys in response:', possibleKeys);
          for (const key of possibleKeys) {
            if (Array.isArray(data[key]) && data[key].length > 0 && data[key][0]?._id) {
              console.log('[MentionInput] Found users array under key:', key);
              users = data[key];
              break;
            }
          }
        }
        console.log('[MentionInput] Parsed users count:', users.length, users.length > 0 ? 'First user:' : '', users[0] || '');
        setAllUsers(users);
      } catch (err) {
        console.error('[MentionInput] Failed to fetch users:', err?.response?.status, err?.response?.data || err.message);
      }
    };
    fetchUsers();
  }, []);

  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    const cursorPos = e.target.selectionStart;
    onChange(newValue);
    const textBeforeCursor = newValue.substring(0, cursorPos);
    const lastAtIdx = textBeforeCursor.lastIndexOf('@');
    if (lastAtIdx !== -1) {
      const charBefore = lastAtIdx > 0 ? textBeforeCursor[lastAtIdx - 1] : ' ';
      if (charBefore === ' ' || charBefore === '\n' || lastAtIdx === 0) {
        const query = textBeforeCursor.substring(lastAtIdx + 1);
        if (!/\s/.test(query)) {
          setMentionQuery(query);
          setMentionStart(lastAtIdx);
          const filtered = allUsers.filter(u => u.name?.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
          console.log('[MentionInput] Query:', query, 'Total users:', allUsers.length, 'Filtered:', filtered.length);
          setFilteredUsers(filtered);
          setShowDropdown(filtered.length > 0);
          setSelectedIdx(0);
          return;
        }
      }
    }
    setShowDropdown(false);
    setMentionQuery('');
    setMentionStart(-1);
  }, [onChange, allUsers]);

  const insertMention = useCallback((user) => {
    if (mentionStart === -1) return;
    const before = value.substring(0, mentionStart);
    const after = value.substring(mentionStart + 1 + mentionQuery.length);
    const newValue = `${before}@${user.name}${after ? after : ' '}`;
    onChange(newValue);
    setShowDropdown(false);
    setMentionQuery('');
    setMentionStart(-1);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        const pos = before.length + 1 + user.name.length + 1;
        inputRef.current.setSelectionRange(pos, pos);
      }
    }, 0);
  }, [value, onChange, mentionStart, mentionQuery]);

  const handleKeyDown = (e) => {
    if (showDropdown) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(prev => Math.min(prev + 1, filteredUsers.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && filteredUsers[selectedIdx]) {
        e.preventDefault();
        insertMention(filteredUsers[selectedIdx]);
        return;
      } else if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    }
    if (e.key === 'Enter' && !showDropdown && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) && inputRef.current && !inputRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative flex-1">
      <input
        ref={inputRef}
        type="text"
        className={className || 'w-full bg-transparent border-none outline-none text-[#0f1419] text-[15px] placeholder:text-[#536471] py-3.5'}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        autoComplete="off"
      />
      {showDropdown && (
        <div className="absolute bottom-[calc(100%+8px)] left-0 right-0 max-h-[240px] overflow-y-auto bg-white border border-[#eff3f4] rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.2)] z-[200] animate-in slide-in-from-bottom-2 fade-in duration-150" ref={dropdownRef}>
          {filteredUsers.map((user, idx) => (
            <div
              key={user._id}
              className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors duration-150 first:rounded-t-2xl last:rounded-b-2xl ${idx === selectedIdx ? 'bg-[#f7f9f9]' : 'hover:bg-[#f7f9f9]'}`}
              onClick={() => insertMention(user)}
              onMouseEnter={() => setSelectedIdx(idx)}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-xBlue to-[#1a6fb5] flex items-center justify-center shrink-0 overflow-hidden">
                {user.photo ? (
                  <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-sm">{user.name?.charAt(0)?.toUpperCase() || '?'}</span>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-[15px] text-[#0f1419] whitespace-nowrap overflow-hidden text-ellipsis">{user.name}</span>
                {user.email && <span className="text-sm text-[#536471] whitespace-nowrap overflow-hidden text-ellipsis">{user.email}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MentionInput;
