from sqlmodel import Session
from app.models.activity import ActivityLog

def log_activity(
    session: Session, 
    user_id: int, 
    action: str, 
    target_type: str, 
    target_id: int, 
    details: str = None
):
    """
    Utility function to log user actions in the system.
    """
    log_entry = ActivityLog(
        user_id=user_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        details=details
    )
    session.add(log_entry)
    # We commit here or let the router commit?
    # Better to just add to session and let the router handle the final commit.
