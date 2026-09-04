import random
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import engine, Base, get_db
from app.models import User, Farmer, Product, Order, TransportBid, Rating
from app import schemas
from app.ml_model import predictor_instance
from app.seed_data import seed_database

from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(
    title="Smart India Direct Farmer Marketplace API (SIH26033)",
    version="1.0.0",
    description="Connecting Indian farmers directly to buyers with agent onboarding, ML price forecasting, dynamic logistics & Escrow payouts."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "frontend")
if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    seed_database()

@app.get("/")
def read_root():
    from fastapi.responses import FileResponse
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {
        "status": "online",
        "platform": "Direct Farmer-to-Buyer Digital Marketplace (SIH26033)",
        "ministry": "Ministry of Consumer Affairs, Food & Public Distribution",
        "docs_url": "/docs"
    }

@app.get("/app.jsx")
def serve_app_jsx():
    from fastapi.responses import FileResponse
    jsx_path = os.path.join(FRONTEND_DIR, "app.jsx")
    return FileResponse(jsx_path, media_type="text/babel")


# --- AUTH & USER RBAC ---
@app.get("/api/auth/users", response_model=List[schemas.UserSchema])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()

@app.post("/api/auth/login")
def login_user(credentials: schemas.UserLoginSchema, db: Session = Depends(get_db)):
    phone_clean = credentials.phone.strip()
    user = db.query(User).filter(User.phone == phone_clean).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found. Please register first.")
    
    if user.password and user.password != credentials.password.strip():
        raise HTTPException(status_code=400, detail="Invalid password. Please check your credentials.")

    token = f"token_{user.id}_{user.role}"
    return {
        "status": "success",
        "user": {
            "id": user.id,
            "name": user.name,
            "role": user.role,
            "phone": user.phone,
            "village": user.village,
            "state": user.state,
            "language_pref": user.language_pref
        },
        "token": token
    }

@app.post("/api/auth/register", response_model=schemas.UserSchema)
def register_user(user_data: schemas.UserRegisterSchema, db: Session = Depends(get_db)):
    phone_clean = user_data.phone.strip()
    existing_user = db.query(User).filter(User.phone == phone_clean).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Phone number already registered. Please log in.")

    new_user = User(
        name=user_data.name.strip(),
        role=user_data.role,
        phone=phone_clean,
        password=user_data.password.strip(),
        village=user_data.village or "Khanna",
        state=user_data.state or "Punjab",
        language_pref=user_data.language_pref or "hi"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    if new_user.role == "farmer":
        farmer_entry = db.query(Farmer).filter(Farmer.phone == phone_clean).first()
        if not farmer_entry:
            new_farmer = Farmer(
                agent_id=2,
                name=new_user.name,
                phone=new_user.phone,
                village=new_user.village or "Khanna",
                state=new_user.state or "Punjab",
                bank_account_mock="SBIN000" + str(new_user.id).zfill(6),
                total_acres=3.0
            )
            db.add(new_farmer)
            db.commit()

    return new_user

# --- CROPS / MARKETPLACE ---
@app.get("/api/crops", response_model=List[schemas.ProductSchema])
def list_crops(
    crop_name: Optional[str] = None,
    grade: Optional[str] = None,
    location: Optional[str] = None,
    max_price: Optional[float] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product).filter(Product.status != "sold")
    if crop_name and crop_name.strip() != "":
        query = query.filter(Product.crop_name.ilike(f"%{crop_name.strip()}%"))
    if grade and grade != "ALL":
        query = query.filter(Product.quality_grade == grade)
    if location and location.strip() != "":
        query = query.filter(Product.location.ilike(f"%{location.strip()}%"))
    if max_price:
        query = query.filter(Product.unit_price <= max_price)
    
    results = query.all()
    
    # Smart Hub-Pooling Logic
    from collections import defaultdict
    pool_groups = defaultdict(float)
    
    # Calculate totals per location + crop_name
    for item in results:
        key = (item.location, item.crop_name)
        pool_groups[key] += item.quantity_quintals
        
    # Assign pooling flags
    for item in results:
        key = (item.location, item.crop_name)
        total_yield = pool_groups[key]
        if total_yield >= 30:
            item.is_pooled = True
            item.pooled_yield = total_yield
        else:
            item.is_pooled = False
            item.pooled_yield = 0.0

    return results

@app.post("/api/crops", response_model=schemas.ProductSchema)
def create_crop(crop_data: schemas.ProductCreateSchema, db: Session = Depends(get_db)):
    farmer = db.query(Farmer).filter(Farmer.id == crop_data.farmer_id).first()
    farmer_name = farmer.name if farmer else "Farmer #" + str(crop_data.farmer_id)

    new_product = Product(
        farmer_id=crop_data.farmer_id,
        farmer_name=farmer_name,
        crop_name=crop_data.crop_name,
        quantity_quintals=crop_data.quantity_quintals,
        unit_price=crop_data.unit_price,
        quality_grade=crop_data.quality_grade or "A",
        location=crop_data.location,
        state=crop_data.state,
        harvest_date=crop_data.harvest_date,
        status="listed",
        pool_id=crop_data.pool_id
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

# --- VILLAGE FPO / CSC AGENT PORTAL ---
@app.get("/api/agent/farmers", response_model=List[schemas.FarmerSchema])
def get_agent_farmers(agent_id: int = 2, db: Session = Depends(get_db)):
    return db.query(Farmer).filter(Farmer.agent_id == agent_id).all()

@app.post("/api/agent/farmers", response_model=schemas.FarmerSchema)
def add_farmer_under_agent(farmer_data: schemas.FarmerCreateSchema, db: Session = Depends(get_db)):
    new_farmer = Farmer(
        agent_id=farmer_data.agent_id or 2,
        name=farmer_data.name,
        phone=farmer_data.phone,
        village=farmer_data.village,
        state=farmer_data.state,
        bank_account_mock=farmer_data.bank_account_mock,
        total_acres=farmer_data.total_acres or 2.5
    )
    db.add(new_farmer)
    db.commit()
    db.refresh(new_farmer)
    return new_farmer

@app.get("/api/agent/summary")
def get_agent_summary(agent_id: int = 2, db: Session = Depends(get_db)):
    farmers = db.query(Farmer).filter(Farmer.agent_id == agent_id).all()
    farmer_ids = [f.id for f in farmers]
    
    products = db.query(Product).filter(Product.farmer_id.in_(farmer_ids)).all() if farmer_ids else []
    
    total_listed_quintals = sum(p.quantity_quintals for p in products)
    total_estimated_value = sum(p.quantity_quintals * p.unit_price for p in products)

    return {
        "agent_id": agent_id,
        "total_onboarded_farmers": len(farmers),
        "total_active_listings": len(products),
        "total_listed_quintals": total_listed_quintals,
        "total_estimated_value_inr": total_estimated_value,
        "payout_status": "Escrow Ready (Direct UPI / Bank)"
    }

# --- ORDERS & ESCROW PAYMENTS ---
@app.post("/api/orders", response_model=schemas.OrderSchema)
def place_order(order_data: schemas.OrderCreateSchema, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == order_data.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    buyer = db.query(User).filter(User.id == order_data.buyer_id).first()
    buyer_name = buyer.name if buyer else "Buyer #" + str(order_data.buyer_id)

    total_crop_price = product.unit_price * order_data.quantity
    # Calculate freight based on simulated distance (approx INR 45 per quintal flat estimate)
    base_freight = round(max(350.0, order_data.quantity * 45.0), 2)

    # Check if pooled lot (cluster yield >= 30 quintals in same village location & crop)
    same_cluster_crops = db.query(Product).filter(
        Product.location == product.location,
        Product.crop_name == product.crop_name,
        Product.status != "sold"
    ).all()
    cluster_yield = sum(c.quantity_quintals for c in same_cluster_crops)
    is_pooled = (cluster_yield >= 30.0) or bool(product.pool_id)

    freight = round(base_freight * 0.65, 2) if is_pooled else base_freight
    total_payable = total_crop_price + freight

    otp_pickup = str(random.randint(1000, 9999))
    otp_delivery = str(random.randint(1000, 9999))

    new_order = Order(
        product_id=product.id,
        buyer_id=order_data.buyer_id,
        buyer_name=buyer_name,
        quantity=order_data.quantity,
        price_per_quintal=product.unit_price,
        total_price=total_crop_price,
        freight_cost=freight,
        total_payable=total_payable,
        status="placed",
        otp_pickup=otp_pickup,
        otp_delivery=otp_delivery,
        delivery_address=order_data.delivery_address,
        pool_id=product.pool_id
    )

    # Mark product status as sold or update quantity
    if order_data.quantity >= product.quantity_quintals:
        product.status = "sold"

    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order

@app.get("/api/orders", response_model=List[schemas.OrderSchema])
def get_orders(user_id: Optional[int] = None, role: Optional[str] = None, db: Session = Depends(get_db)):
    if role == "buyer" and user_id:
        return db.query(Order).filter(Order.buyer_id == user_id).all()
    elif role == "transporter" and user_id:
        return db.query(Order).filter(Order.transporter_id == user_id).all()
    return db.query(Order).all()

@app.put("/api/orders/{order_id}/verify-otp")
def verify_order_otp(order_id: int, step: str, otp: str, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if step == "pickup":
        if order.otp_pickup != otp.strip():
            raise HTTPException(status_code=400, detail="Invalid Pickup OTP")
        order.status = "in_transit"
        message = "Pickup OTP Verified! Escrow Stage 1 (20% Advance Freight) released to Transporter."
    elif step == "delivery":
        if order.otp_delivery != otp.strip():
            raise HTTPException(status_code=400, detail="Invalid Delivery OTP")
        order.status = "delivered"
        message = "Delivery OTP Verified! Escrow Stage 2 (100% Crop Value + Balance Freight) released directly to Farmer Bank Account!"
    else:
        raise HTTPException(status_code=400, detail="Invalid step parameter")

    db.commit()
    return {"status": "success", "order_status": order.status, "message": message}

# --- LOGISTICS & TRANSPORTER BIDS ---
@app.get("/api/transport/orders", response_model=List[schemas.OrderSchema])
def get_transport_open_orders(db: Session = Depends(get_db)):
    return db.query(Order).filter(Order.status.in_(["placed", "assigned"])).all()

@app.post("/api/transport/bids", response_model=schemas.TransportBidSchema)
def submit_transport_bid(bid_data: schemas.TransportBidCreateSchema, db: Session = Depends(get_db)):
    transporter = db.query(User).filter(User.id == bid_data.transporter_id).first()
    t_name = transporter.name if transporter else "Transporter #" + str(bid_data.transporter_id)

    bid = TransportBid(
        order_id=bid_data.order_id,
        transporter_id=bid_data.transporter_id,
        transporter_name=t_name,
        bid_amount=bid_data.bid_amount,
        vehicle_type=bid_data.vehicle_type,
        driver_phone=bid_data.driver_phone,
        status="pending"
    )
    db.add(bid)
    db.commit()
    db.refresh(bid)
    return bid

@app.put("/api/transport/bids/{bid_id}/accept")
def accept_transport_bid(bid_id: int, db: Session = Depends(get_db)):
    bid = db.query(TransportBid).filter(TransportBid.id == bid_id).first()
    if not bid:
        raise HTTPException(status_code=404, detail="Bid not found")
    
    bid.status = "accepted"
    order = db.query(Order).filter(Order.id == bid.order_id).first()
    if order:
        order.transporter_id = bid.transporter_id
        order.freight_cost = bid.bid_amount
        order.total_payable = order.total_price + bid.bid_amount
        order.status = "assigned"

    db.commit()
    return {"status": "success", "message": f"Bid from {bid.transporter_name} accepted for Order #{order.id}"}

# --- ML PRICE & DEMAND PREDICTION API ---
@app.post("/api/predict-price")
def predict_fair_price(payload: schemas.PricePredictRequestSchema):
    prediction = predictor_instance.predict(
        crop=payload.crop_name,
        state=payload.state or "Punjab",
        season=payload.season or "Rabi",
        grade=payload.quality_grade or "A",
        volume=payload.quantity_quintals or 50.0
    )
    return prediction


# --- MUTUAL RATING & REVIEWS API ---
@app.post("/api/ratings", response_model=schemas.RatingSchema)
def create_rating(rating_data: schemas.RatingCreateSchema, db: Session = Depends(get_db)):
    if rating_data.rating_stars < 1 or rating_data.rating_stars > 5:
        raise HTTPException(status_code=400, detail="Rating stars must be between 1 and 5")

    new_rating = Rating(
        order_id=rating_data.order_id,
        reviewer_id=rating_data.reviewer_id,
        reviewer_name=rating_data.reviewer_name,
        reviewer_role=rating_data.reviewer_role,
        target_type=rating_data.target_type,
        target_id=rating_data.target_id,
        rating_stars=rating_data.rating_stars,
        review_text=rating_data.review_text
    )
    db.add(new_rating)
    db.commit()
    db.refresh(new_rating)
    return new_rating

@app.get("/api/ratings", response_model=List[schemas.RatingSchema])
def get_ratings(
    target_type: Optional[str] = None,
    target_id: Optional[int] = None,
    order_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Rating)
    if target_type:
        query = query.filter(Rating.target_type == target_type)
    if target_id:
        query = query.filter(Rating.target_id == target_id)
    if order_id:
        query = query.filter(Rating.order_id == order_id)
    return query.all()

@app.get("/api/ratings/summary")
def get_ratings_summary(db: Session = Depends(get_db)):
    all_ratings = db.query(Rating).all()
    from collections import defaultdict
    sums = defaultdict(float)
    counts = defaultdict(int)

    for r in all_ratings:
        key = f"{r.target_type}_{r.target_id}"
        sums[key] += r.rating_stars
        counts[key] += 1

    summary = {}
    for key, count in counts.items():
        summary[key] = {
            "average_rating": round(sums[key] / count, 1),
            "total_reviews": count
        }
    return summary
