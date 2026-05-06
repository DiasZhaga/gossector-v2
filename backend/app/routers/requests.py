import logging
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.config import get_settings
from app.db import get_db
from app.models import Attachment, ServiceRequest, User
from app.schemas import AttachmentRead, ServiceRequestCreate, ServiceRequestRead
from app.security import get_current_user


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/requests", tags=["requests"])
settings = get_settings()


def _get_owned_request_or_404(
    request_id: int, current_user: User, db: Session
) -> ServiceRequest:
    service_request = db.scalar(
        select(ServiceRequest)
        .options(selectinload(ServiceRequest.attachments))
        .where(
            ServiceRequest.id == request_id,
            ServiceRequest.user_id == current_user.id,
        )
    )
    if not service_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found",
        )
    return service_request


@router.post("", response_model=ServiceRequestRead, status_code=status.HTTP_201_CREATED)
def create_request(
    payload: ServiceRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "citizen":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens can create requests",
        )

    service_request = ServiceRequest(
        title=payload.title,
        description=payload.description,
        user_id=current_user.id,
    )
    db.add(service_request)
    db.commit()
    db.refresh(service_request)

    logger.info(
        "Service request created: request_id=%s user_id=%s",
        service_request.id,
        current_user.id,
    )
    return service_request


@router.get("/my", response_model=list[ServiceRequestRead])
def list_my_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "citizen":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens can view personal requests",
        )

    requests = db.scalars(
        select(ServiceRequest)
        .options(selectinload(ServiceRequest.attachments))
        .where(ServiceRequest.user_id == current_user.id)
        .order_by(ServiceRequest.created_at.desc())
    ).all()
    return list(requests)


@router.get("/{id}", response_model=ServiceRequestRead)
def get_request(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "citizen":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens can view personal requests",
        )
    return _get_owned_request_or_404(id, current_user, db)


@router.post(
    "/{id}/attachments",
    response_model=AttachmentRead,
    status_code=status.HTTP_201_CREATED,
)
async def upload_attachment(
    id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "citizen":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens can upload attachments",
        )

    service_request = _get_owned_request_or_404(id, current_user, db)
    settings.upload_path.mkdir(parents=True, exist_ok=True)

    extension = Path(file.filename or "").suffix
    safe_name = f"{uuid4().hex}{extension}"
    stored_path = settings.upload_path / safe_name
    content = await file.read()
    stored_path.write_bytes(content)

    attachment = Attachment(
        request_id=service_request.id,
        filename=file.filename or safe_name,
        stored_path=str(stored_path),
        content_type=file.content_type,
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    logger.info(
        "Attachment uploaded: attachment_id=%s request_id=%s user_id=%s",
        attachment.id,
        service_request.id,
        current_user.id,
    )
    return attachment
