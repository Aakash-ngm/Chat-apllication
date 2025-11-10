import { UserAvatar } from "./UserAvatar";
import type { MessageWithUser } from "@shared/schema";
import { format } from "date-fns";

interface MessageBubbleProps {
  message: MessageWithUser;
  isOwnMessage: boolean;
}

export function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  const userName = message.user.firstName && message.user.lastName
    ? `${message.user.firstName} ${message.user.lastName}`
    : message.user.email || "Anonymous";

  const formattedTime = format(new Date(message.createdAt), "h:mm a");

  return (
    <div
      className={`flex gap-3 max-w-prose ${isOwnMessage ? "ml-auto flex-row-reverse" : ""}`}
      data-testid={`message-${message.id}`}
    >
      {!isOwnMessage && (
        <div className="flex-shrink-0">
          <UserAvatar user={message.user} size="sm" />
        </div>
      )}
      
      <div className={`flex flex-col gap-1 ${isOwnMessage ? "items-end" : "items-start"}`}>
        {!isOwnMessage && (
          <div className="text-sm font-medium text-foreground px-3">
            {userName}
          </div>
        )}
        
        <div
          className={`px-4 py-2.5 rounded-lg ${
            isOwnMessage
              ? "bg-primary text-primary-foreground"
              : "bg-card text-card-foreground border border-card-border"
          }`}
        >
          <p className="text-base whitespace-pre-wrap break-words" data-testid={`message-content-${message.id}`}>
            {message.content}
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground font-mono px-3" data-testid={`message-time-${message.id}`}>
          {formattedTime}
        </div>
      </div>
      
      {isOwnMessage && (
        <div className="flex-shrink-0">
          <UserAvatar user={message.user} size="sm" />
        </div>
      )}
    </div>
  );
}
