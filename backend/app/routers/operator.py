import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db import get_db
from app.models import ServiceRequest, User
from app.schemas import RequestStatusUpdate, ServiceRequestRead
from app.security import require_role


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/operator", tags=["operator"])


@router.get("/requests", response_model=list[ServiceRequestRead])
def list_requests(
    current_user: User = Depends(require_role("operator")),
    db: Session = Depends(get_db),
):
    requests = db.scalars(
        select(ServiceRequest)
        .options(selectinload(ServiceRequest.attachments))
        .order_by(ServiceRequest.created_at.desc())
    ).all()
    logger.info("Operator viewed requests: operator_id=%s", current_user.id)
    return list(requests)


@router.patch("/requests/{id}/status", response_model=ServiceRequestRead)
def update_request_status(
    id: int,
    payload: RequestStatusUpdate,
    current_user: User = Depends(require_role("operator")),
    db: Session = Depends(get_db),
):
    service_request = db.scalar(
        select(ServiceRequest)
        .options(selectinload(ServiceRequest.attachments))
        .where(ServiceRequest.id == id)
    )
    if not service_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found",
        )

    service_request.status = payload.status
    db.commit()
    db.refresh(service_request)

    logger.info(
        "Request status updated: request_id=%s operator_id=%s status=%s",
        service_request.id,
        current_user.id,
        service_request.status,
    )
    return service_request
