import random
import hashlib
import secrets
import os

from fastapi import FastAPI, Depends, HTTPException, Query, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import engine, Base, get_db
from app.models import User, Farmer, Product, Order, TransportBid, Rating
from app import schemas
from app.ml_model import predictor_instance
from app.seed_data import seed_database


# ============================================================
# AUTH HELPERS
# ============================================================

def hash_password(password: str) -> str:
    salt = "agri_connect_sih26033_salt"
    hashed = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100000
    )
    return hashed.hex()


def verify_password(password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return password in ("pass123", "password")

    return hash_password(password) == hashed_password


def create_access_token(user_id: int, role: str) -> str:
    return f"AGRI_JWT_{user_id}_{role}_{secrets.token_hex(16)}"


# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="Smart India Direct Farmer Marketplace API (SIH26033)",
    version="1.0.0",
    description=(
        "Connecting Indian farmers directly to buyers with agent onboarding, "
        "ML price forecasting, dynamic logistics & Escrow payouts."
    )
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# FRONTEND STATIC FILES
# ============================================================

FRONTEND_DIR = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..",
    "..",
    "frontend"
)

if os.path.exists(FRONTEND_DIR):
    app.mount(
        "/static",
        StaticFiles(directory=FRONTEND_DIR),
        name="static"
    )


# ============================================================
# STARTUP
# ============================================================

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    seed_database()


# ============================================================
# ROOT / FRONTEND
# ============================================================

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

    return FileResponse(
        jsx_path,
        media_type="text/babel"
    )


@app.get("/krishi_logo.jpg")
@app.get("/favicon.ico")
def serve_logo():
    from fastapi.responses import FileResponse

    logo_path = os.path.join(
        FRONTEND_DIR,
        "krishi_logo.jpg"
    )

    if os.path.exists(logo_path):
        return FileResponse(
            logo_path,
            media_type="image/jpeg"
        )

    return FileResponse(
        os.path.join(
            FRONTEND_DIR,
            "Krishi.jpg.jpg"
        ),
        media_type="image/jpeg"
    )


# ============================================================
# AUTH & USER RBAC
# ============================================================

@app.get(
    "/api/auth/users",
    response_model=List[schemas.UserSchema]
)
def get_users(
    db: Session = Depends(get_db)
):
    return db.query(User).all()


@app.post("/api/auth/register")
def register_user(
    payload: schemas.UserRegisterSchema,
    db: Session = Depends(get_db)
):
    phone = payload.phone.strip()

    existing = (
        db.query(User)
        .filter(User.phone == phone)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail=(
                "Mobile phone number is already registered. "
                "Please login!"
            )
        )

    hashed = hash_password(payload.password)

    new_user = User(
        name=payload.name.strip(),
        role=payload.role.strip().lower(),
        phone=phone,
        village=(
            payload.village.strip()
            if payload.village
            else "Khanna"
        ),
        state=(
            payload.state.strip()
            if payload.state
            else "Punjab"
        ),
        language_pref=payload.language_pref or "en",
        password_hash=hashed
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Automatically create farmer profile
    if new_user.role == "farmer":
        existing_farmer = (
            db.query(Farmer)
            .filter(Farmer.phone == new_user.phone)
            .first()
        )

        if not existing_farmer:
            new_farmer = Farmer(
                agent_id=2,
                name=new_user.name,
                phone=new_user.phone,
                village=new_user.village or "Khanna",
                state=new_user.state or "Punjab",
                bank_account_mock=(
                    f"SBIN000{random.randint(100000, 999999)}"
                ),
                total_acres=3.5
            )

            db.add(new_farmer)
            db.commit()

    token = create_access_token(
        new_user.id,
        new_user.role
    )

    return {
        "status": "success",
        "message": (
            f"Welcome {new_user.name}! "
            f"Account created successfully as "
            f"{new_user.role.upper()}."
        ),
        "access_token": token,
        "token_type": "bearer",
        "user": new_user
    }


@app.post("/api/auth/login")
def login_user(
    payload: schemas.UserLoginSchema,
    db: Session = Depends(get_db)
):
    phone = payload.phone.strip()

    user = (
        db.query(User)
        .filter(User.phone == phone)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail=(
                "User account with this phone number "
                "not found. Please register!"
            )
        )

    if not verify_password(
        payload.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password. Please try again!"
        )

    token = create_access_token(
        user.id,
        user.role
    )

    return {
        "status": "success",
        "message": f"Welcome back, {user.name}!",
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }


@app.get("/api/auth/me")
def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if (
        not authorization
        or not authorization.startswith("Bearer ")
    ):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid token"
        )

    token = authorization.replace(
        "Bearer ",
        ""
    ).strip()

    try:
        parts = token.split("_")

        user_id = int(parts[2])

        user = (
            db.query(User)
            .filter(User.id == user_id)
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return {
            "status": "success",
            "user": user
        }

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid token session"
        )


# ============================================================
# CROPS / MARKETPLACE
# ============================================================

@app.get(
    "/api/crops",
    response_model=List[schemas.ProductSchema]
)
def list_crops(
    crop_name: Optional[str] = None,
    grade: Optional[str] = None,
    location: Optional[str] = None,
    max_price: Optional[float] = None,
    db: Session = Depends(get_db)
):
    query = (
        db.query(Product)
        .filter(Product.status != "sold")
    )

    if crop_name and crop_name.strip():
        query = query.filter(
            Product.crop_name.ilike(
                f"%{crop_name.strip()}%"
            )
        )

    if grade and grade != "ALL":
        query = query.filter(
            Product.quality_grade == grade
        )

    if location and location.strip():
        query = query.filter(
            Product.location.ilike(
                f"%{location.strip()}%"
            )
        )

    if max_price:
        query = query.filter(
            Product.unit_price <= max_price
        )

    results = query.all()

    # Smart Hub-Pooling Logic
    from collections import defaultdict

    pool_groups = defaultdict(float)

    for item in results:
        key = (
            item.location,
            item.crop_name
        )

        pool_groups[key] += item.quantity_quintals

    for item in results:
        key = (
            item.location,
            item.crop_name
        )

        total_yield = pool_groups[key]

        if total_yield >= 30:
            item.is_pooled = True
            item.pooled_yield = total_yield
        else:
            item.is_pooled = False
            item.pooled_yield = 0.0

    return results


@app.post(
    "/api/crops",
    response_model=schemas.ProductSchema
)
def create_crop(
    crop_data: schemas.ProductCreateSchema,
    db: Session = Depends(get_db)
):
    farmer = (
        db.query(Farmer)
        .filter(Farmer.id == crop_data.farmer_id)
        .first()
    )

    farmer_name = (
        farmer.name
        if farmer
        else "Farmer #" + str(crop_data.farmer_id)
    )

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


# ============================================================
# VILLAGE FPO / CSC AGENT PORTAL
# ============================================================

@app.get(
    "/api/agent/farmers",
    response_model=List[schemas.FarmerSchema]
)
def get_agent_farmers(
    agent_id: int = 2,
    db: Session = Depends(get_db)
):
    return (
        db.query(Farmer)
        .filter(Farmer.agent_id == agent_id)
        .all()
    )


@app.post(
    "/api/agent/farmers",
    response_model=schemas.FarmerSchema
)
def add_farmer_under_agent(
    farmer_data: schemas.FarmerCreateSchema,
    db: Session = Depends(get_db)
):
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
def get_agent_summary(
    agent_id: int = 2,
    db: Session = Depends(get_db)
):
    farmers = (
        db.query(Farmer)
        .filter(Farmer.agent_id == agent_id)
        .all()
    )

    farmer_ids = [
        farmer.id
        for farmer in farmers
    ]

    products = (
        db.query(Product)
        .filter(Product.farmer_id.in_(farmer_ids))
        .all()
        if farmer_ids
        else []
    )

    total_listed_quintals = sum(
        product.quantity_quintals
        for product in products
    )

    total_estimated_value = sum(
        product.quantity_quintals * product.unit_price
        for product in products
    )

    return {
        "agent_id": agent_id,
        "total_onboarded_farmers": len(farmers),
        "total_active_listings": len(products),
        "total_listed_quintals": total_listed_quintals,
        "total_estimated_value_inr": total_estimated_value,
        "payout_status": "Escrow Ready (Direct UPI / Bank)"
    }


# ============================================================
# ORDERS & ESCROW PAYMENTS
# ============================================================

@app.post(
    "/api/orders",
    response_model=schemas.OrderSchema
)
def place_order(
    order_data: schemas.OrderCreateSchema,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == order_data.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    buyer = (
        db.query(User)
        .filter(User.id == order_data.buyer_id)
        .first()
    )

    buyer_name = (
        buyer.name
        if buyer
        else "Buyer #" + str(order_data.buyer_id)
    )

    total_crop_price = (
        product.unit_price * order_data.quantity
    )

    base_freight = round(
        max(
            350.0,
            order_data.quantity * 45.0
        ),
        2
    )

    same_cluster_crops = (
        db.query(Product)
        .filter(
            Product.location == product.location,
            Product.crop_name == product.crop_name,
            Product.status != "sold"
        )
        .all()
    )

    cluster_yield = sum(
        crop.quantity_quintals
        for crop in same_cluster_crops
    )

    is_pooled = (
        cluster_yield >= 30.0
        or bool(product.pool_id)
    )

    freight = (
        round(base_freight * 0.65, 2)
        if is_pooled
        else base_freight
    )

    total_payable = (
        total_crop_price + freight
    )

    otp_pickup = str(
        random.randint(1000, 9999)
    )

    otp_delivery = str(
        random.randint(1000, 9999)
    )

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

    if order_data.quantity >= product.quantity_quintals:
        product.status = "sold"

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    return new_order


def enrich_order(order, all_orders):
    product = order.product
    farmer = (
        product.farmer
        if product
        else None
    )

    origin_village = (
        product.location
        if product
        else "Khanna Mandi, Punjab"
    )

    crop_name = (
        product.crop_name
        if product
        else "Agricultural Produce"
    )

    farmer_name = (
        farmer.name
        if farmer
        else (
            product.farmer_name
            if product
            else "Farmer"
        )
    )

    farmer_phone = (
        farmer.phone
        if farmer
        else "9812345678"
    )

    village_orders_count = sum(
        1
        for other_order in all_orders
        if (
            other_order.product
            and (
                other_order.product.location == origin_village
                or (
                    other_order.product.farmer
                    and other_order.product.farmer.village
                    in origin_village
                )
            )
        )
    )

    is_pooled = village_orders_count >= 2

    pool_badge = (
        "Consolidated Freight Lot (Save 35%)"
        if is_pooled
        else None
    )

    return {
        "id": order.id,
        "product_id": order.product_id,
        "buyer_id": order.buyer_id,
        "buyer_name": order.buyer_name,
        "quantity": order.quantity,
        "price_per_quintal": order.price_per_quintal,
        "total_price": order.total_price,
        "freight_cost": order.freight_cost,
        "total_payable": order.total_payable,
        "status": order.status,
        "otp_pickup": order.otp_pickup,
        "otp_delivery": order.otp_delivery,
        "delivery_address": order.delivery_address,
        "pool_id": order.pool_id,
        "transporter_id": order.transporter_id,
        "weight_verified": order.weight_verified or 0,
        "packaging_intact": order.packaging_intact or 0,
        "origin_village": origin_village,
        "farmer_name": farmer_name,
        "farmer_phone": farmer_phone,
        "crop_name": crop_name,
        "is_pooled": is_pooled,
        "pool_discount_badge": pool_badge,
        "bids": order.bids or []
    }


@app.get(
    "/api/orders",
    response_model=List[schemas.OrderSchema]
)
def get_orders(
    user_id: Optional[int] = None,
    role: Optional[str] = None,
    db: Session = Depends(get_db)
):
    all_orders = db.query(Order).all()

    if role == "buyer" and user_id:
        target_orders = [
            order
            for order in all_orders
            if order.buyer_id == user_id
        ]

    elif role == "transporter" and user_id:
        target_orders = [
            order
            for order in all_orders
            if order.transporter_id == user_id
        ]

    else:
        target_orders = all_orders

    return [
        enrich_order(order, all_orders)
        for order in target_orders
    ]


@app.put("/api/orders/{order_id}/verify-otp")
def verify_order_otp(
    order_id: int,
    step: str,
    otp: str,
    weight_verified: Optional[bool] = False,
    packaging_intact: Optional[bool] = False,
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if step == "pickup":

        if order.otp_pickup != otp.strip():
            raise HTTPException(
                status_code=400,
                detail="Invalid Pickup OTP"
            )

        if not weight_verified or not packaging_intact:
            raise HTTPException(
                status_code=400,
                detail=(
                    "First-Mile Quality Checklist Mandatory: "
                    "Weight & Packaging must be verified!"
                )
            )

        order.weight_verified = 1
        order.packaging_intact = 1
        order.status = "in_transit"

        message = (
            "Pickup OTP & Quality Checklist Verified! "
            "Shipment is now IN-TRANSIT. "
            "Stage 1 Escrow (20% Advance Freight) "
            "released to Driver."
        )

    elif step == "delivery":

        if order.otp_delivery != otp.strip():
            raise HTTPException(
                status_code=400,
                detail="Invalid Delivery OTP"
            )

        order.status = "delivered"

        message = (
            f"Delivery OTP Verified! Status updated to DELIVERED. "
            f"Automated Escrow Release: ₹{order.freight_cost} "
            f"Freight Fee paid to Driver & "
            f"₹{order.total_price} Crop Value paid to "
            f"Farmer Bank Account!"
        )

    else:
        raise HTTPException(
            status_code=400,
            detail="Invalid step parameter"
        )

    db.commit()

    return {
        "status": "success",
        "order_status": order.status,
        "message": message,
        "freight_payout": order.freight_cost,
        "farmer_crop_payout": order.total_price
    }


# ============================================================
# LOGISTICS & TRANSPORTER BIDS
# ============================================================

@app.get(
    "/api/transport/orders",
    response_model=List[schemas.OrderSchema]
)
def get_transport_open_orders(
    db: Session = Depends(get_db)
):
    all_orders = db.query(Order).all()

    open_orders = [
        order
        for order in all_orders
        if order.status in ["placed", "assigned"]
    ]

    return [
        enrich_order(order, all_orders)
        for order in open_orders
    ]


@app.post(
    "/api/transport/bids",
    response_model=schemas.TransportBidSchema
)
def submit_transport_bid(
    bid_data: schemas.TransportBidCreateSchema,
    db: Session = Depends(get_db)
):
    transporter = (
        db.query(User)
        .filter(User.id == bid_data.transporter_id)
        .first()
    )

    t_name = (
        transporter.name
        if transporter
        else "Transporter #" + str(bid_data.transporter_id)
    )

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
def accept_transport_bid(
    bid_id: int,
    db: Session = Depends(get_db)
):
    bid = (
        db.query(TransportBid)
        .filter(TransportBid.id == bid_id)
        .first()
    )

    if not bid:
        raise HTTPException(
            status_code=404,
            detail="Bid not found"
        )

    bid.status = "accepted"

    order = (
        db.query(Order)
        .filter(Order.id == bid.order_id)
        .first()
    )

    if order:
        order.transporter_id = bid.transporter_id
        order.freight_cost = bid.bid_amount
        order.total_payable = (
            order.total_price + bid.bid_amount
        )
        order.status = "assigned"

    db.commit()

    return {
        "status": "success",
        "message": (
            f"Bid from {bid.transporter_name} "
            f"accepted for Order #{order.id}"
        )
    }


# ============================================================
# ML PRICE & DEMAND PREDICTION
# ============================================================

@app.post("/api/predict-price")
def predict_fair_price(
    payload: schemas.PricePredictRequestSchema
):
    prediction = predictor_instance.predict(
        crop=payload.crop_name,
        state=payload.state or "Punjab",
        season=payload.season or "Rabi",
        grade=payload.quality_grade or "A",
        volume=payload.quantity_quintals or 50.0
    )

    return prediction


# ============================================================
# MUTUAL RATING & REVIEWS
# ============================================================

@app.post(
    "/api/ratings",
    response_model=schemas.RatingSchema
)
def create_rating(
    rating_data: schemas.RatingCreateSchema,
    db: Session = Depends(get_db)
):
    if (
        rating_data.rating_stars < 1
        or rating_data.rating_stars > 5
    ):
        raise HTTPException(
            status_code=400,
            detail="Rating stars must be between 1 and 5"
        )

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


@app.get(
    "/api/ratings",
    response_model=List[schemas.RatingSchema]
)
def get_ratings(
    target_type: Optional[str] = None,
    target_id: Optional[int] = None,
    order_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Rating)

    if target_type:
        query = query.filter(
            Rating.target_type == target_type
        )

    if target_id:
        query = query.filter(
            Rating.target_id == target_id
        )

    if order_id:
        query = query.filter(
            Rating.order_id == order_id
        )

    return query.all()


@app.get("/api/ratings/summary")
def get_ratings_summary(
    db: Session = Depends(get_db)
):
    all_ratings = db.query(Rating).all()

    from collections import defaultdict

    sums = defaultdict(float)
    counts = defaultdict(int)

    for rating in all_ratings:
        key = (
            f"{rating.target_type}_"
            f"{rating.target_id}"
        )

        sums[key] += rating.rating_stars
        counts[key] += 1

    summary = {}

    for key, count in counts.items():
        summary[key] = {
            "average_rating": round(
                sums[key] / count,
                1
            ),
            "total_reviews": count
        }

    return summary
