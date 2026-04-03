from datetime import datetime, timezone
from typing import Optional
from sqlmodel import Field, SQLModel

class ActivityLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    action: str = Field(index=True)  # e.g., "Updated Task Status", "Created Project"
    target_type: str = Field(index=True)  # e.g., "task", "project"
    target_id: int = Field(index=True)
    details: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
