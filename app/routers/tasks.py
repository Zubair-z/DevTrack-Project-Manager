from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models.user import User
from app.models.project import Project
from app.models.task import Task, TaskCreate, TaskRead, TaskUpdate
from app.core.dependencies import get_current_user
from app.core.utils import log_activity

router = APIRouter(tags=["tasks"])

@router.post("/projects/{project_id}/tasks/", response_model=TaskRead, status_code=201)
def create_task(
    project_id: int, 
    task_in: TaskCreate, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can add tasks")
    
    db_task = Task(
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
        priority=task_in.priority,
        project_id=project_id,
        assignee_id=task_in.assignee_id,
        due_date=task_in.due_date
    )
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task

@router.get("/projects/{project_id}/tasks/", response_model=List[TaskRead])
def read_tasks(
    project_id: int, 
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assignee_id: Optional[int] = None,
    search: Optional[str] = None,
    offset: int = 0,
    limit: int = 20,
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    query = select(Task).where(Task.project_id == project_id)
    if status:
        query = query.where(Task.status == status)
    if priority:
        query = query.where(Task.priority == priority)
    if assignee_id:
        query = query.where(Task.assignee_id == assignee_id)
    if search:
        query = query.where(Task.title.contains(search) | Task.description.contains(search))
        
    tasks = session.exec(query.offset(offset).limit(limit)).all()
    return tasks

@router.put("/tasks/{task_id}", response_model=TaskRead)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    project = task.project
    if current_user.id not in [project.owner_id, task.assignee_id]:
        raise HTTPException(status_code=403, detail="Only owner or assignee can update task")
    
    task_data = task_in.model_dump(exclude_unset=True)
    for key, value in task_data.items():
        setattr(task, key, value)
    
    # Log the update activity
    log_activity(
        session=session,
        user_id=current_user.id,
        action="Updated Task",
        target_type="task",
        target_id=task.id,
        details=f"Updated fields: {', '.join(task_data.keys())}"
    )
    
    session.add(task)
    session.commit()
    session.refresh(task)
    return task

@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task.project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the project owner can delete tasks")
        
    session.delete(task)
    session.commit()
    return {"message": "Task deleted successfully"}
