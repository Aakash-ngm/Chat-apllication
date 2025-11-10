import { UserAvatar } from "./UserAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { User } from "@shared/schema";
import { Users } from "lucide-react";

interface OnlineUsersListProps {
  users: User[];
  currentUserId?: string;
}

export function OnlineUsersList({ users, currentUserId }: OnlineUsersListProps) {
  const otherUsers = users.filter(u => u.id !== currentUserId);

  return (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-sidebar-foreground" />
          <h2 className="text-lg font-semibold text-sidebar-foreground" data-testid="text-online-count">
            Online ({otherUsers.length})
          </h2>
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {otherUsers.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No other users online
            </div>
          ) : (
            otherUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-3 p-3 rounded-md hover-elevate cursor-pointer"
                data-testid={`user-item-${user.id}`}
              >
                <UserAvatar user={user} size="sm" showOnline isOnline />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-sidebar-foreground truncate">
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.email || "Anonymous"}
                  </div>
                  {user.email && user.firstName && (
                    <div className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
