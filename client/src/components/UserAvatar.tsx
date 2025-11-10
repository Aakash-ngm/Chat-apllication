import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@shared/schema";

interface UserAvatarProps {
  user: User;
  size?: "sm" | "md" | "lg";
  showOnline?: boolean;
  isOnline?: boolean;
}

export function UserAvatar({ user, size = "md", showOnline = false, isOnline = false }: UserAvatarProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getBackgroundColor = () => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-orange-500",
      "bg-pink-500",
      "bg-teal-500",
    ];
    const index = (user.id?.charCodeAt(0) || 0) % colors.length;
    return colors[index];
  };

  return (
    <div className="relative inline-block">
      <Avatar className={sizeClasses[size]} data-testid={`avatar-${user.id}`}>
        <AvatarImage 
          src={user.profileImageUrl || undefined} 
          alt={user.firstName || user.email || "User"} 
          className="object-cover"
        />
        <AvatarFallback className={`${getBackgroundColor()} text-white font-medium`}>
          {getInitials()}
        </AvatarFallback>
      </Avatar>
      {showOnline && (
        <div
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
            isOnline ? "bg-status-online" : "bg-status-offline"
          }`}
          data-testid={`status-indicator-${user.id}`}
        />
      )}
    </div>
  );
}
