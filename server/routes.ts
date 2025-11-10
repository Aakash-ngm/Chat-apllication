// Routes implementation - integrating Auth, Database, and WebSocket
import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { parse as parseCookie } from "cookie";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { getSession } from "./replitAuth";
import { insertMessageSchema } from "@shared/schema";
import type { User } from "@shared/schema";

interface ExtendedWebSocket extends WebSocket {
  userId?: string;
  userName?: string;
  isAuthenticated?: boolean;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware setup
  await setupAuth(app);

  // Store session middleware for WebSocket authentication
  const sessionMiddleware = getSession();

  // Create HTTP server first
  const httpServer = createServer(app);

  // WebSocket server setup - with authentication
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: "/ws",
    verifyClient: (info, callback) => {
      // Parse cookies from the request
      const cookies = info.req.headers.cookie ? parseCookie(info.req.headers.cookie) : {};
      const sessionCookie = cookies['connect.sid'];
      
      if (!sessionCookie) {
        callback(false, 401, "Unauthorized");
        return;
      }
      
      // Verify session using Express session middleware
      const req = info.req as any;
      const res = { 
        getHeader: () => {},
        setHeader: () => {},
      } as any;
      
      sessionMiddleware(req, res, () => {
        if (req.session && req.session.passport && req.session.passport.user) {
          callback(true);
        } else {
          callback(false, 401, "Unauthorized");
        }
      });
    }
  });
  
  const onlineUsers = new Map<string, { userId: string; userName: string; ws: ExtendedWebSocket }>();

  const broadcastOnlineUsers = async () => {
    const userIds = Array.from(new Set(
      Array.from(onlineUsers.values()).map(data => data.userId)
    ));
    
    const users = await Promise.all(
      userIds.map(id => storage.getUser(id))
    );
    
    const validUsers = users.filter((u): u is User => u !== undefined);
    
    const message = JSON.stringify({ type: "onlineUsers", users: validUsers });
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  wss.on("connection", async (ws: ExtendedWebSocket, req: any) => {
    console.log("New authenticated WebSocket connection");

    // Get user from session (already verified in verifyClient)
    const user = req.session?.passport?.user;
    if (!user || !user.claims) {
      ws.close(1008, "Unauthorized");
      return;
    }

    const userId = user.claims.sub;
    const dbUser = await storage.getUser(userId);
    
    if (!dbUser) {
      ws.close(1008, "User not found");
      return;
    }

    // Set authenticated user info on WebSocket
    ws.userId = userId;
    ws.userName = dbUser.firstName && dbUser.lastName
      ? `${dbUser.firstName} ${dbUser.lastName}`
      : dbUser.email || "Anonymous";
    ws.isAuthenticated = true;

    // Add to online users
    onlineUsers.set(userId, { userId, userName: ws.userName, ws });
    await broadcastOnlineUsers();

    ws.on("message", async (data) => {
      // Verify WebSocket is still authenticated
      if (!ws.isAuthenticated || !ws.userId) {
        ws.close(1008, "Unauthorized");
        return;
      }

      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case "message":
            // Message creation is handled by HTTP POST, this just triggers refresh
            const newMessageNotification = JSON.stringify({ type: "newMessage" });
            wss.clients.forEach((client) => {
              if (client.readyState === WebSocket.OPEN && client !== ws) {
                client.send(newMessageNotification);
              }
            });
            break;

          case "typing":
            // Use authenticated userId and userName from WebSocket, not from client
            const typingNotification = JSON.stringify({
              type: "typing",
              userId: ws.userId,
              userName: ws.userName,
            });
            wss.clients.forEach((client) => {
              if (client.readyState === WebSocket.OPEN && client !== ws) {
                client.send(typingNotification);
              }
            });
            break;
        }
      } catch (error) {
        console.error("Error handling WebSocket message:", error);
      }
    });

    ws.on("close", async () => {
      if (ws.userId) {
        onlineUsers.delete(ws.userId);
        await broadcastOnlineUsers();
      }
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Message routes
  app.get("/api/messages", isAuthenticated, async (req, res) => {
    try {
      const messages = await storage.getAllMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMessageSchema.parse(req.body);
      
      const message = await storage.createMessage(userId, validatedData);
      
      // Broadcast new message to all connected WebSocket clients
      const messageWithUser = await storage.getUser(userId).then(user => ({
        ...message,
        user: user!,
      }));
      
      const notification = JSON.stringify({ 
        type: "newMessage", 
        message: messageWithUser 
      });
      
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(notification);
        }
      });
      
      res.status(201).json(message);
    } catch (error: any) {
      console.error("Error creating message:", error);
      
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid message data", errors: error.errors });
        return;
      }
      
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  return httpServer;
}
