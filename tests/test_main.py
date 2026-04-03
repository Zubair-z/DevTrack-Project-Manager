import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine, select
from sqlmodel.pool import StaticPool
from app.main import app
from app.database import get_session
from app.models.user import User

# Setup in-memory SQLite for testing
engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)

def override_get_session():
    with Session(engine) as session:
        yield session

app.dependency_overrides[get_session] = override_get_session

client = TestClient(app)

@pytest.fixture(name="session")
def session_fixture():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    SQLModel.metadata.drop_all(engine)

def get_token(username, role="developer"):
    client.post(
        "/auth/register",
        json={"username": username, "email": f"{username}@ex.com", "password": "pw", "role": role}
    )
    res = client.post("/auth/login", data={"username": username, "password": "pw"})
    return res.json()["access_token"]

def test_rbac_project_deletion(session: Session):
    # Developer tries to delete
    dev_token = get_token("dev1", role="developer")
    proj_id = client.post("/projects/", json={"name": "P1"}, headers={"Authorization": f"Bearer {dev_token}"}).json()["id"]
    
    response = client.delete(f"/projects/{proj_id}", headers={"Authorization": f"Bearer {dev_token}"})
    assert response.status_code == 403
    assert "Insufficient role" in response.json()["detail"]

    # Lead can delete their own project
    lead_token = get_token("lead1", role="lead")
    proj_id2 = client.post("/projects/", json={"name": "P2"}, headers={"Authorization": f"Bearer {lead_token}"}).json()["id"]
    response = client.delete(f"/projects/{proj_id2}", headers={"Authorization": f"Bearer {lead_token}"})
    assert response.status_code == 200

def test_task_filters_and_pagination(session: Session):
    token = get_token("owner1", role="lead")
    proj_id = client.post("/projects/", json={"name": "P1"}, headers={"Authorization": f"Bearer {token}"}).json()["id"]
    
    # Create 3 tasks
    client.post(f"/projects/{proj_id}/tasks/", json={"title": "Task Alpha", "priority": "high"}, headers={"Authorization": f"Bearer {token}"})
    client.post(f"/projects/{proj_id}/tasks/", json={"title": "Task Beta", "priority": "low"}, headers={"Authorization": f"Bearer {token}"})
    client.post(f"/projects/{proj_id}/tasks/", json={"title": "Gamma", "priority": "high"}, headers={"Authorization": f"Bearer {token}"})
    
    # Test Filter by priority
    res = client.get(f"/projects/{proj_id}/tasks/?priority=high", headers={"Authorization": f"Bearer {token}"})
    assert len(res.json()) == 2
    
    # Test Search
    res = client.get(f"/projects/{proj_id}/tasks/?search=Beta", headers={"Authorization": f"Bearer {token}"})
    assert len(res.json()) == 1
    assert res.json()[0]["title"] == "Task Beta"
    
    # Test Pagination
    res = client.get(f"/projects/{proj_id}/tasks/?limit=1", headers={"Authorization": f"Bearer {token}"})
    assert len(res.json()) == 1

def test_activity_logging(session: Session):
    token = get_token("user1", role="lead")
    proj_id = client.post("/projects/", json={"name": "P1"}, headers={"Authorization": f"Bearer {token}"}).json()["id"]
    task_id = client.post(f"/projects/{proj_id}/tasks/", json={"title": "T1"}, headers={"Authorization": f"Bearer {token}"}).json()["id"]
    
    # Update task (should trigger log)
    client.put(f"/tasks/{task_id}", json={"status": "done"}, headers={"Authorization": f"Bearer {token}"})
    
    # Check if log exists (via direct session check since we don't have an activity endpoint yet)
    from app.models.activity import ActivityLog
    logs = session.exec(select(ActivityLog)).all()
    assert len(logs) > 0
    assert logs[0].action == "Updated Task"

def test_task_due_date(session: Session):
    token = get_token("user_deadline")
    proj_id = client.post("/projects/", json={"name": "P1"}, headers={"Authorization": f"Bearer {token}"}).json()["id"]
    
    from datetime import datetime, timezone, timedelta
    due = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
    
    res = client.post(
        f"/projects/{proj_id}/tasks/",
        json={"title": "Deadline Task", "due_date": due},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res.status_code == 201
    assert res.json()["due_date"] is not None
