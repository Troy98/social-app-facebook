import { Link } from 'react-router-dom';

const MentionText = ({ text, users = [] }) => {
  if (!text) return null;
  const parts = [];
  let remaining = text;

  while (remaining.length > 0) {
    const atIdx = remaining.indexOf('@');
    if (atIdx === -1) {
      parts.push({ type: 'text', value: remaining });
      break;
    }
    if (atIdx > 0) {
      parts.push({ type: 'text', value: remaining.substring(0, atIdx) });
    }
    const afterAt = remaining.substring(atIdx + 1);
    let matched = false;
    const sortedUsers = [...users].sort((a, b) => (b.name?.length || 0) - (a.name?.length || 0));
    for (const user of sortedUsers) {
      if (!user.name) continue;
      if (afterAt.toLowerCase().startsWith(user.name.toLowerCase())) {
        const nextChar = afterAt[user.name.length];
        if (!nextChar || /[\s,.!?;:)}\]]/.test(nextChar)) {
          parts.push({ type: 'mention', value: user.name, userId: user._id });
          remaining = afterAt.substring(user.name.length);
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      const wordMatch = afterAt.match(/^(\w+)/);
      if (wordMatch) {
        const wordUser = users.find(u => u.name?.toLowerCase() === wordMatch[1].toLowerCase());
        if (wordUser) {
          parts.push({ type: 'mention', value: wordUser.name, userId: wordUser._id });
        } else {
          parts.push({ type: 'mention-unknown', value: wordMatch[1] });
        }
        remaining = afterAt.substring(wordMatch[1].length);
      } else {
        parts.push({ type: 'text', value: '@' });
        remaining = afterAt;
      }
    }
  }

  return (
    <span>
      {parts.map((part, i) => {
        if (part.type === 'mention' && part.userId) {
          return (
            <Link 
              key={i} 
              to={`/profile/${part.userId}`} 
              className="text-xBlue no-underline transition-colors duration-150 relative -z-0 hover:underline hover:bg-xBlue/10 hover:rounded hover:-m-0.5 hover:p-0.5" 
              onClick={(e) => e.stopPropagation()}
            >
              @{part.value}
            </Link>
          );
        }
        if (part.type === 'mention-unknown') {
          return <span key={i} className="text-[#536471]">@{part.value}</span>;
        }
        return <span key={i}>{part.value}</span>;
      })}
    </span>
  );
};

export default MentionText;
