import { cn } from "../lib/utils";
import type { Comment } from "../types";
import { User } from "lucide-react";

export interface CommentThreadProps {
  comments: Comment[];
  className?: string;
}

export function CommentThread({ comments, className }: CommentThreadProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="rounded-lg border border-border bg-card p-3"
        >
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span className="font-medium">{comment.author}</span>
            <span>&middot;</span>
            <span>{new Date(comment.created_at).toLocaleString()}</span>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-sm">{comment.body}</p>
        </div>
      ))}
    </div>
  );
}
