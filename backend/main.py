import os
import shutil
import uuid
import re
from contextlib import asynccontextmanager
from typing import List, Optional
import uvicorn
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Query, BackgroundTasks, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

from database import engine, Base, get_db, get_database_info
import models
import schemas
import email_service
from config import settings
from seed_data import seed_default_posts, seed_default_notes, seed_default_projects, seed_default_about, slugify
from auth import verify_admin, is_admin_authenticated, create_admin_token

# Ensure database tables exist in Neon / DB
Base.metadata.create_all(bind=engine)

# Ensure upload directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Seed initial posts, notes, projects, and about profile if DB is newly created
    db = next(get_db())
    try:
        seed_default_posts(db)
        seed_default_notes(db)
        seed_default_projects(db)
        seed_default_about(db)
    finally:
        db.close()
    yield
    # Shutdown logic if needed

app = FastAPI(
    title="Santheri Blog API",
    description="Backend API for Santheri's Personal Blog connected with Neon PostgreSQL. Admin actions are secured with Bearer authentication.",
    version="1.0.0",
    docs_url="/docs" if settings.enable_docs else None,
    redoc_url="/redoc" if settings.enable_docs else None,
    lifespan=lifespan
)

# Enable CORS for React Vite
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploads from local disk or Neon PostgreSQL database fallback
@app.get("/uploads/{filename}", summary="Serve uploaded file with Neon DB fallback")
def get_uploaded_static_file(filename: str, db: Session = Depends(get_db)):
    local_path = os.path.join(UPLOAD_DIR, filename)
    mime_types = {
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
        ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif"
    }
    _, ext = os.path.splitext(filename)
    media_type = mime_types.get(ext.lower(), "image/jpeg")

    # 1. Check local uploads dir
    if os.path.exists(local_path):
        with open(local_path, "rb") as f:
            return Response(
                content=f.read(),
                media_type=media_type,
                headers={"Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*"}
            )

    # 2. Fallback to Neon database
    db_img = db.query(models.UploadedImage).filter(models.UploadedImage.filename == filename).first()
    if db_img:
        data_bytes = bytes(db_img.data) if isinstance(db_img.data, memoryview) else db_img.data
        return Response(
            content=data_bytes,
            media_type=db_img.content_type,
            headers={"Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*"}
        )

    raise HTTPException(status_code=404, detail="Image not found")


def estimate_reading_time(content: str) -> str:
    word_count = len(re.findall(r'\w+', content or ''))
    minutes = max(1, round(word_count / 200))
    return f"{minutes} min read"

@app.get("/")
def root():
    return {"message": "Santheri Blog API is running smoothly", "docs": "/docs"}

@app.get("/api/status", response_model=schemas.DatabaseStatus)
def get_system_status(db: Session = Depends(get_db)):
    info = get_database_info()
    count = db.query(models.Post).count()
    return {
        "is_neon": info["is_neon"],
        "database_type": info["database_type"],
        "url_configured": info["url_configured"],
        "total_posts": count,
        "error": info.get("error")
    }

@app.get("/api/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = ["Travel", "Technology", "Life"]
    result = []
    for cat in categories:
        count = db.query(models.Post).filter(
            models.Post.category.ilike(cat),
            models.Post.is_draft == False
        ).count()
        result.append({"name": cat, "count": count})
    return result

@app.get("/api/posts", response_model=List[schemas.PostResponse])
def get_posts(
    category: Optional[str] = Query(None, description="Filter by Travel, Technology, or Life"),
    search: Optional[str] = Query(None, description="Search in title or description"),
    include_drafts: bool = Query(False, description="Include drafts for admin view"),
    db: Session = Depends(get_db),
    is_admin: bool = Depends(is_admin_authenticated)
):
    try:
        query = db.query(models.Post)
        
        # Only authenticated admin may view drafts
        if not (include_drafts and is_admin):
            query = query.filter(models.Post.is_draft == False)
            
        if category and category.lower() != "all":
            query = query.filter(models.Post.category.ilike(category.strip()))
            
        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    models.Post.title.ilike(search_term),
                    models.Post.description.ilike(search_term),
                    models.Post.content.ilike(search_term)
                )
            )
            
        posts = query.order_by(desc(models.Post.created_at)).all()
        return posts
    except Exception:
        return db.query(models.Post).filter(models.Post.is_draft == False).order_by(desc(models.Post.created_at)).all()

@app.get("/api/posts/{slug_or_id}", response_model=schemas.PostResponse)
def get_post(slug_or_id: str, db: Session = Depends(get_db)):
    post = None
    if slug_or_id.isdigit():
        post = db.query(models.Post).filter(models.Post.id == int(slug_or_id)).first()
    
    if not post:
        post = db.query(models.Post).filter(models.Post.slug == slug_or_id).first()
        
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
        
    return post

@app.post("/api/posts", response_model=schemas.PostResponse, status_code=status.HTTP_201_CREATED, summary="[Admin] Create Blog Post")
def create_post(
    post_in: schemas.PostCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    # Normalize category
    category_map = {"travel": "Travel", "technology": "Technology", "life": "Life"}
    normalized_category = category_map.get(post_in.category.strip().lower(), post_in.category.strip().title())
    
    # Generate slug if empty
    slug = post_in.slug or slugify(post_in.title)
    if not slug:
        slug = f"post-{uuid.uuid4().hex[:8]}"
        
    # Check if slug exists, if so append random suffix
    existing = db.query(models.Post).filter(models.Post.slug == slug).first()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"
        
    reading_time = post_in.reading_time or estimate_reading_time(post_in.content)
    
    db_post = models.Post(
        title=post_in.title.strip(),
        slug=slug,
        description=post_in.description.strip() if post_in.description else None,
        category=normalized_category,
        content=post_in.content,
        cover_image=post_in.cover_image,
        font_style=post_in.font_style or "serif",
        is_draft=bool(post_in.is_draft),
        reading_time=reading_time
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)

    # Automatically notify active subscribers if post is published immediately
    if not db_post.is_draft:
        subscribers = db.query(models.Subscriber.email).filter(models.Subscriber.is_active == True).all()
        emails = [s[0] for s in subscribers]
        if emails:
            background_tasks.add_task(
                email_service.dispatch_post_notification_to_subscribers,
                db_post,
                emails
            )

    return db_post

@app.put("/api/posts/{post_id}", response_model=schemas.PostResponse, summary="[Admin] Update Blog Post")
def update_post(
    post_id: int,
    post_update: schemas.PostUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    was_draft = db_post.is_draft
    update_data = post_update.dict(exclude_unset=True)
    
    if "category" in update_data and update_data["category"]:
        category_map = {"travel": "Travel", "technology": "Technology", "life": "Life"}
        cat = update_data["category"].strip().lower()
        update_data["category"] = category_map.get(cat, update_data["category"].strip().title())
        
    if "content" in update_data and update_data["content"] and "reading_time" not in update_data:
        update_data["reading_time"] = estimate_reading_time(update_data["content"])
        
    for key, value in update_data.items():
        setattr(db_post, key, value)
        
    db.commit()
    db.refresh(db_post)

    # If transitioned from draft to published, automatically notify subscribers
    if was_draft and not db_post.is_draft:
        subscribers = db.query(models.Subscriber.email).filter(models.Subscriber.is_active == True).all()
        emails = [s[0] for s in subscribers]
        if emails:
            background_tasks.add_task(
                email_service.dispatch_post_notification_to_subscribers,
                db_post,
                emails
            )

    return db_post

@app.post("/api/posts/{post_id}/notify-subscribers", summary="[Admin] Manually Notify Subscribers")
def notify_subscribers_manual(
    post_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    """Allows admin to manually trigger or re-broadcast a post notification to subscribers."""
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Post not found")
    if db_post.is_draft:
        raise HTTPException(status_code=400, detail="Cannot broadcast notifications for a draft post.")

    subscribers = db.query(models.Subscriber.email).filter(models.Subscriber.is_active == True).all()
    emails = [s[0] for s in subscribers]
    if not emails:
        return {"message": "No active subscribers found.", "count": 0}

    background_tasks.add_task(
        email_service.dispatch_post_notification_to_subscribers,
        db_post,
        emails
    )
    return {"message": f"Broadcasting notification to {len(emails)} active subscriber(s).", "count": len(emails)}

@app.delete("/api/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT, summary="[Admin] Delete Blog Post")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Post not found")
    db.delete(db_post)
    db.commit()
    return None

# ==============================================================================
# NEWSLETTER SUBSCRIPTION ENDPOINTS
# ==============================================================================

EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$')

@app.post("/api/subscribe", response_model=schemas.SubscribeStatusResponse)
def subscribe(sub_in: schemas.SubscribeRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    email = sub_in.email.strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = db.query(models.Subscriber).filter(models.Subscriber.email == email).first()
    config = email_service.get_email_config()

    if existing:
        if existing.is_active:
            # Send confirmation email so the user gets instant delivery confirmation
            welcome_payload = email_service.build_welcome_email(email, config["base_url"])
            background_tasks.add_task(
                email_service.send_email,
                email,
                welcome_payload["subject"],
                welcome_payload["html"],
                welcome_payload["text"]
            )
            return {
                "success": True,
                "message": "You are subscribed! We sent a confirmation email to your inbox.",
                "email": email,
                "already_subscribed": True
            }
        else:
            existing.is_active = True
            db.commit()
            welcome_payload = email_service.build_welcome_email(email, config["base_url"])
            background_tasks.add_task(
                email_service.send_email,
                email,
                welcome_payload["subject"],
                welcome_payload["html"],
                welcome_payload["text"]
            )
            return {
                "success": True,
                "message": "Welcome back! Your subscription has been reactivated.",
                "email": email,
                "already_subscribed": False
            }

    # New subscriber
    new_sub = models.Subscriber(email=email, is_active=True)
    db.add(new_sub)
    db.commit()

    # Send welcome email asynchronously
    welcome_payload = email_service.build_welcome_email(email, config["base_url"])
    background_tasks.add_task(
        email_service.send_email,
        email,
        welcome_payload["subject"],
        welcome_payload["html"],
        welcome_payload["text"]
    )

    return {
        "success": True,
        "message": "Thank you for subscribing! You will receive new stories as soon as they are published.",
        "email": email,
        "already_subscribed": False
    }

@app.post("/api/unsubscribe")
def unsubscribe(sub_in: schemas.SubscribeRequest, db: Session = Depends(get_db)):
    email = sub_in.email.strip().lower()
    subscriber = db.query(models.Subscriber).filter(models.Subscriber.email == email).first()
    if subscriber:
        subscriber.is_active = False
        db.commit()
    return {"success": True, "message": "You have been unsubscribed."}

@app.get("/api/subscribers", response_model=schemas.SubscribersSummary, summary="[Admin] List Subscribers")
def get_subscribers(
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    subscribers = db.query(models.Subscriber).order_by(desc(models.Subscriber.created_at)).all()
    total_active = sum(1 for s in subscribers if s.is_active)
    config = email_service.get_email_config()
    return {
        "total_active": total_active,
        "smtp_configured": config["configured"],
        "subscribers": subscribers
    }

@app.delete("/api/subscribers/{subscriber_id}", summary="[Admin] Delete Subscriber")
def delete_subscriber(
    subscriber_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    sub = db.query(models.Subscriber).filter(models.Subscriber.id == subscriber_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    email = sub.email
    db.delete(sub)
    db.commit()
    return {"success": True, "message": f"Subscriber {email} removed successfully"}

@app.post("/api/subscribers/test-email", summary="[Admin] Send Test Email")
def send_test_subscriber_email(
    sub_in: schemas.SubscribeRequest,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    email = sub_in.email.strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    config = email_service.get_email_config()
    if not config["configured"]:
        raise HTTPException(status_code=400, detail="SMTP is not configured in backend/.env")

    test_content = email_service.build_test_email(email, config["base_url"])
    result = email_service.send_email(
        email,
        test_content["subject"],
        test_content["html"],
        test_content["text"]
    )
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Failed to send test email"))
    return {"success": True, "message": f"Test email sent successfully to {email}!"}


@app.post("/api/upload", response_model=schemas.UploadResponse, summary="[Admin] Upload Media File")
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    # Validate extension
    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif"}
    filename = file.filename or "upload.jpg"
    _, ext = os.path.splitext(filename)
    if ext.lower() not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file extension {ext}. Allowed: {', '.join(allowed_extensions)}"
        )
        
    content_bytes = await file.read()
    mime_types = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
        ".gif": "image/gif",
        ".svg": "image/svg+xml",
        ".avif": "image/avif"
    }
    content_type = file.content_type or mime_types.get(ext.lower(), "image/jpeg")

    unique_filename = f"{uuid.uuid4().hex[:12]}{ext.lower()}"

    # Store permanently in Neon PostgreSQL database
    db_image = models.UploadedImage(
        filename=unique_filename,
        content_type=content_type,
        data=content_bytes
    )
    db.add(db_image)
    db.commit()
    db.refresh(db_image)

    # Also keep a local cache in UPLOAD_DIR
    try:
        destination_path = os.path.join(UPLOAD_DIR, unique_filename)
        with open(destination_path, "wb") as buffer:
            buffer.write(content_bytes)
    except Exception:
        pass

    file_url = f"/api/images/{db_image.id}"
    return {"url": file_url, "filename": filename}


@app.get("/api/images/{image_id}", summary="Get persistent uploaded image")
def get_image(image_id: int, db: Session = Depends(get_db)):
    img = db.query(models.UploadedImage).filter(models.UploadedImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Image not found")
    data_bytes = bytes(img.data) if isinstance(img.data, memoryview) else img.data
    return Response(
        content=data_bytes,
        media_type=img.content_type,
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
            "Access-Control-Allow-Origin": "*"
        }
    )

# ==============================================================================
# FIELD NOTES ENDPOINTS
# ==============================================================================

@app.get("/api/notes", response_model=List[schemas.NoteResponse])
def get_notes(db: Session = Depends(get_db)):
    notes = db.query(models.Note).order_by(desc(models.Note.created_at)).all()
    return notes

@app.post("/api/notes", response_model=schemas.NoteResponse, status_code=status.HTTP_201_CREATED, summary="[Admin] Create Field Note")
def create_note(
    note_in: schemas.NoteCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_note = models.Note(
        title=note_in.title.strip(),
        thought=note_in.thought.strip()
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

@app.put("/api/notes/{note_id}", response_model=schemas.NoteResponse, summary="[Admin] Update Field Note")
def update_note(
    note_id: int,
    note_update: schemas.NoteUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Note not found")
    if note_update.title is not None:
        db_note.title = note_update.title.strip()
    if note_update.thought is not None:
        db_note.thought = note_update.thought.strip()
    db.commit()
    db.refresh(db_note)
    return db_note

@app.delete("/api/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT, summary="[Admin] Delete Field Note")
def delete_note(
    note_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(db_note)
    db.commit()
    return None

# ==============================================================================
# PROJECTS ENDPOINTS
# ==============================================================================

@app.get("/api/projects", response_model=List[schemas.ProjectResponse], summary="List Projects")
def get_projects(db: Session = Depends(get_db)):
    projects = db.query(models.Project).order_by(models.Project.id).all()
    return projects

@app.post("/api/projects", response_model=schemas.ProjectResponse, status_code=status.HTTP_201_CREATED, summary="[Admin] Create Project")
def create_project(
    project_in: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_project = models.Project(
        number=project_in.number,
        category=project_in.category.strip(),
        title=project_in.title.strip(),
        description=project_in.description.strip(),
        tags=project_in.tags.strip() if project_in.tags else None,
        github_url=project_in.github_url.strip() if project_in.github_url else None,
        live_url=project_in.live_url.strip() if project_in.live_url else None
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@app.put("/api/projects/{project_id}", response_model=schemas.ProjectResponse, summary="[Admin] Update Project")
def update_project(
    project_id: int,
    project_update: schemas.ProjectUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project_update.title is not None:
        db_project.title = project_update.title.strip()
    if project_update.category is not None:
        db_project.category = project_update.category.strip()
    if project_update.description is not None:
        db_project.description = project_update.description.strip()
    if project_update.tags is not None:
        db_project.tags = project_update.tags.strip()
    if project_update.github_url is not None:
        db_project.github_url = project_update.github_url.strip() or None
    if project_update.live_url is not None:
        db_project.live_url = project_update.live_url.strip() or None
    if project_update.number is not None:
        db_project.number = project_update.number.strip() or None
    db.commit()
    db.refresh(db_project)
    return db_project

@app.delete("/api/projects/{project_id}", summary="[Admin] Delete Project")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(db_project)
    db.commit()
    return {"success": True, "message": "Project deleted successfully"}

# ==============================================================================
# ABOUT PROFILE ENDPOINTS
# ==============================================================================

@app.get("/api/about", response_model=schemas.AboutProfileResponse, summary="Get About Profile")
def get_about(db: Session = Depends(get_db)):
    profile = db.query(models.AboutProfile).filter(models.AboutProfile.id == 1).first()
    if not profile:
        import seed_data
        seed_data.seed_default_about(db)
        profile = db.query(models.AboutProfile).filter(models.AboutProfile.id == 1).first()
    return profile

@app.put("/api/about", response_model=schemas.AboutProfileResponse, summary="[Admin] Update About Profile")
def update_about(
    about_update: schemas.AboutProfileUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin)
):
    profile = db.query(models.AboutProfile).filter(models.AboutProfile.id == 1).first()
    if not profile:
        profile = models.AboutProfile(
            id=1,
            headline=about_update.headline or "A little bit about me.",
            bio=about_update.bio or "",
            avatar_image=about_update.avatar_image
        )
        db.add(profile)
    else:
        if about_update.headline is not None:
            profile.headline = about_update.headline.strip()
        if about_update.bio is not None:
            profile.bio = about_update.bio.strip()
        if about_update.avatar_image is not None:
            profile.avatar_image = about_update.avatar_image.strip() or None
    db.commit()
    db.refresh(profile)
    return profile

# ==============================================================================
# ADMIN AUTHENTICATION VERIFY ENDPOINT
# ==============================================================================

@app.post("/api/admin/verify", response_model=schemas.AdminVerifyResponse, summary="Verify Admin Passcode & Get Token")
def verify_admin_password(payload: schemas.AdminVerifyRequest):
    expected_password = settings.admin_password.strip()
    if not payload.password or payload.password.strip() != expected_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect admin passcode. Access denied."
        )
    token = create_admin_token()
    return {
        "success": True,
        "token": token,
        "message": "Admin authenticated successfully."
    }

if __name__ == "__main__":
    host = "0.0.0.0" if (settings.render or os.environ.get("PORT")) else "127.0.0.1"
    uvicorn.run("main:app", host=host, port=settings.port, reload=False if os.environ.get("PORT") else True)

