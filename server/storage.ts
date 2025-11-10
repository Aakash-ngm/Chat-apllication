// Storage implementation - following Replit Auth and database blueprints
import {
  users,
  messages,
  type User,
  type UpsertUser,
  type Message,
  type InsertMessage,
  type MessageWithUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (MANDATORY for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Message operations
  getAllMessages(): Promise<MessageWithUser[]>;
  createMessage(userId: string, message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  // User operations (MANDATORY for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Message operations
  async getAllMessages(): Promise<MessageWithUser[]> {
    const result = await db
      .select({
        id: messages.id,
        userId: messages.userId,
        content: messages.content,
        createdAt: messages.createdAt,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(messages)
      .innerJoin(users, eq(messages.userId, users.id))
      .orderBy(desc(messages.createdAt))
      .limit(100);

    return result.reverse();
  }

  async createMessage(userId: string, messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values({
        userId,
        content: messageData.content,
      })
      .returning();
    return message;
  }
}

export const storage = new DatabaseStorage();
