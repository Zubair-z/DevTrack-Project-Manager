from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models.user import User
from app.models.project import Project, ProjectBase, ProjectCreate, ProjectRead
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/projects", tags=["projects"])

@router.post("/", response_model=ProjectRead, status_code=201)
def create_project(
    project_in: ProjectCreate, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    db_project = Project(
        name=project_in.name,
        description=project_in.description,
        status=project_in.status,
        owner_id=current_user.id
    )
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    return db_project

@router.get("/", response_model=List[ProjectRead])
def read_projects(
    offset: int = 0,
    limit: int = 20,
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    # Pagination added for scalability
    projects = session.exec(
        select(Project).where(Project.owner_id == current_user.id).offset(offset).limit(limit)
    ).all()
    return projects

@router.get("/{project_id}", response_model=ProjectRead)
def read_project(
    project_id: int, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return project

@router.put("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    project_in: ProjectCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can update the project")
    
    project.name = project_in.name
    project.description = project_in.description
    project.status = project_in.status
    
    session.add(project)
    session.commit()
    session.refresh(project)
    return project

@router.delete("/{project_id}")
def delete_project(
    project_id: int, 
    session: Session = Depends(get_session), 
    current_user: User = Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can delete the project")
    
    # RBAC check: Only 'admin' or 'lead' roles can delete projects if they are the owner
    if current_user.role not in ["admin", "lead"]:
         raise HTTPException(status_code=403, detail="Insufficient role: Lead or Admin required for deletion")
    
    session.delete(project)
    session.commit()
    return {"message": "Project deleted successfully"}
