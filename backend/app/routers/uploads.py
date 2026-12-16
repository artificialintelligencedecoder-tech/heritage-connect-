from fastapi import APIRouter, Depends, File, Query, UploadFile

from app.authentication.security import require_admin
from app.models.user import User
from app.services.upload_service import save_uploaded_file

router = APIRouter(prefix="/api/uploads", tags=["File Uploads"])


@router.post("/image")
async def upload_admin_image(
    subfolder: str = Query("heritage", pattern="^(heritage|events|archives|categories)$"),
    file: UploadFile = File(...),
    _admin: User = Depends(require_admin),
):
    """Validate and store an image uploaded from the Admin Dashboard."""
    return await save_uploaded_file(file, subfolder, allow_documents=False, allow_audio=False)
