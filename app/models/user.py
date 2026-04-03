from typing import List, Optional
from sqlmodel import Field, Relationship, SQLModel

class UserBase(SQLModel):
    username: str = Field(index=True, unique=True, min_length=3, max_length=50)
    email: str = Field(index=True, unique=True)
    full_name: Optional[str] = None
    role: str = Field(default="developer")  # developer | admin | lead

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: int

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    projects: List["Project"] = Relationship(back_populates="owner")
    comments: List["Comment"] = Relationship(back_populates="author")
