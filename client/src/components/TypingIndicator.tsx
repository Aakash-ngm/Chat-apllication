import { useEffect, useState } from "react";

interface TypingIndicatorProps {
  userNames: string[];
}

export function TypingIndicator({ userNames }: TypingIndicatorProps) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  if (userNames.length === 0) return null;

  const displayText =
    userNames.length === 1
      ? `${userNames[0]} is typing`
      : userNames.length === 2
      ? `${userNames[0]} and ${userNames[1]} are typing`
      : `${userNames.length} people are typing`;

  return (
    <div className="px-4 py-2 text-sm text-muted-foreground" data-testid="typing-indicator">
      <span className="font-medium">{displayText}</span>
      <span className="inline-block w-6">{dots}</span>
    </div>
  );
}
