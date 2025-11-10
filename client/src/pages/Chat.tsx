import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { OnlineUsersList } from "@/components/OnlineUsersList";
import { ChatArea } from "@/components/ChatArea";
import { MessageInput } from "@/components/MessageInput";
import { Button } from "@/components/ui/button";
import { LogOut, MessageCircle } from "lucide-react";
import type { MessageWithUser, User } from "@shared/schema";

export default function Chat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const { data: messages = [], isLoading: messagesLoading } = useQuery<MessageWithUser[]>({
    queryKey: ["/api/messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", "/api/messages", { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!user) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      // No need to send join message - authentication happens during connection
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case "onlineUsers":
            setOnlineUsers(data.users);
            break;
          case "newMessage":
            // Invalidate queries to refetch messages from server
            queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
            break;
          case "typing":
            if (data.userId !== user.id) {
              setTypingUsers((prev) => {
                if (!prev.includes(data.userName)) {
                  return [...prev, data.userName];
                }
                return prev;
              });
              setTimeout(() => {
                setTypingUsers((prev) => prev.filter((name) => name !== data.userName));
              }, 3000);
            }
            break;
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsConnected(false);
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [user, queryClient]);

  const handleSendMessage = useCallback((content: string) => {
    // Send message via HTTP POST which will handle database storage and WebSocket broadcast
    sendMessageMutation.mutate(content);
  }, [sendMessageMutation]);

  const handleTyping = useCallback(() => {
    if (socket?.readyState === WebSocket.OPEN) {
      // Server will use authenticated userId and userName from session
      socket.send(JSON.stringify({ type: "typing" }));
    }
  }, [socket]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="h-screen flex flex-col">
      <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
            <MessageCircle className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-card-foreground">ChatApp</h1>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-status-online" : "bg-status-offline"}`} />
              <span className="text-xs text-muted-foreground">
                {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {user && (
            <div className="text-sm text-card-foreground">
              {user.firstName && user.lastName
                ? `${user.firstName} ${user.lastName}`
                : user.email}
            </div>
          )}
          <Button
            variant="outline"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-60 flex-shrink-0 hidden md:block">
          <OnlineUsersList users={onlineUsers} currentUserId={user?.id} />
        </div>

        <div className="flex-1 flex flex-col">
          <ChatArea
            messages={messages}
            currentUserId={user?.id}
            typingUsers={typingUsers}
            isLoading={messagesLoading}
          />
          <MessageInput
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            disabled={!isConnected || sendMessageMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}
