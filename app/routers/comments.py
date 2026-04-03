from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models.user import User
from app.models.task import Task
from app.models.comment import Comment, CommentCreate, CommentRead
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/tasks", tags=["comments"])

@router.post("/{task_id}/comments/", response_model=CommentRead, status_code=201)
def create_comment(
    task_id: int, 
    comment_in: CommentCreate, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Authors are the current user
    db_comment = Comment(
        content=comment_in.content,
        task_id=task_id,
        author_id=current_user.id,
        parent_id=comment_in.parent_id
    )
    session.add(db_comment)
    session.commit()
    session.refresh(db_comment)
    return db_comment

@router.get("/{task_id}/comments/", response_model=List[CommentRead])
def read_comments(
    task_id: int, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # We could filter for only top-level comments if we want to handle threading in client
    # but for now we list all for simplicity or as required.
    comments = session.exec(select(Comment).where(Comment.task_id == task_id)).all()
    return comments
