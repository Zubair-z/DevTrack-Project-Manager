from datetime import datetime, timezone
from typing import List, Optional
from sqlmodel import Field, Relationship, SQLModel

class CommentBase(SQLModel):
    content: str = Field(min_length=1)

class CommentCreate(CommentBase):
    task_id: Optional[int] = None
    parent_id: Optional[int] = None

class CommentRead(CommentBase):
    id: int
    task_id: int
    author_id: int
    parent_id: Optional[int]
    created_at: datetime

class Comment(CommentBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    task_id: int = Field(foreign_key="task.id")
    author_id: int = Field(foreign_key="user.id")
    parent_id: Optional[int] = Field(default=None, foreign_key="comment.id")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    task: "Task" = Relationship(back_populates="comments")
    author: "User" = Relationship(back_populates="comments")
    replies: List["Comment"] = Relationship(
        sa_relationship_kwargs={"remote_side": "Comment.id"}
    )
