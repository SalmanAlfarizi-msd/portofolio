import {
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    content: text("content").notNull(),
    avatarUrl: text("avatar_url"),
    isHidden: boolean("is_hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("comments_created_at_idx").on(t.createdAt.desc()),
    check("comments_name_len", sql`char_length(${t.name}) between 1 and 50`),
    check(
      "comments_content_len",
      sql`char_length(${t.content}) between 1 and 500`,
    ),
  ],
);

export type CommentRow = typeof comments.$inferSelect;
