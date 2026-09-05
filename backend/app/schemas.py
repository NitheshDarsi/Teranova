from pydantic import BaseModel
from typing import Optional, List


# ============================================================
# USERS / AUTHENTICATION
# ============================================================

class UserSchema(BaseModel):
    id: int
    name: str
    role: str
    phone: str
    village: Optional[str] = None
    state: Optional[str] = None
    language_pref: Optional[str] = "en"

    class Config:
        from_attributes = True


class UserRegisterSchema(BaseModel):
    name: str
    phone: str
    password: str
    role: str
    village: Optional[str] = "Khanna"
    state: Optional[str] = "Punjab"
    language_pref: Optional[str] = "en"


class UserLoginSchema(BaseModel):
    phone: str
    password: str


class TokenResponseSchema(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserSchema


# ============================================================
# FARMERS
# ============================================================

class FarmerCreateSchema(BaseModel):
    name: str
    phone: str
    village: str
    state: str
    bank_account_mock: str
    total_acres: Optional[float] = 2.5
    agent_id: Optional[int] = None


class FarmerSchema(FarmerCreateSchema):
    id: int

    class Config:
        from_attributes = True


# ============================================================
# PRODUCTS / CROPS
# ============================================================

class ProductCreateSchema(BaseModel):
    farmer_id: int
    crop_name: str
    quantity_quintals: float
    unit_price: float
    quality_grade: Optional[str] = "A"
    location: str
    state: str
    harvest_date: Optional[str] = None
    pool_id: Optional[str] = None


class ProductSchema(ProductCreateSchema):
    id: int
    farmer_name: str
    status: str
    is_pooled: Optional[bool] = False
    pooled_yield: Optional[float] = 0.0

    class Config:
        from_attributes = True


# ============================================================
# ORDERS
# ============================================================

class OrderCreateSchema(BaseModel):
    product_id: int
    buyer_id: int
    quantity: float
    delivery_address: str


# ============================================================
# TRANSPORT
# ============================================================

class TransportBidSchema(BaseModel):
    id: int
    order_id: int
    transporter_id: int
    transporter_name: str
    bid_amount: float
    vehicle_type: str
    driver_phone: str
    status: str

    class Config:
        from_attributes = True


class TransportBidCreateSchema(BaseModel):
    order_id: int
    transporter_id: int
    bid_amount: float
    vehicle_type: str
    driver_phone: str


class OrderSchema(BaseModel):
    id: int
    product_id: int
    buyer_id: int
    buyer_name: str

    quantity: float
    price_per_quintal: float
    total_price: float
    freight_cost: float
    total_payable: float

    status: str

    otp_pickup: str
    otp_delivery: str

    delivery_address: str

    pool_id: Optional[str] = None
    transporter_id: Optional[int] = None

    # Logistics verification
    weight_verified: Optional[int] = 0
    packaging_intact: Optional[int] = 0

    # Enriched marketplace/logistics information
    origin_village: Optional[str] = None
    pickup_location: Optional[str] = None
    pickup_village: Optional[str] = None

    farmer_name: Optional[str] = None
    farmer_phone: Optional[str] = None
    crop_name: Optional[str] = None

    # Pooling
    is_pooled: Optional[bool] = False
    pool_discount_badge: Optional[str] = None

    # Transport bids
    bids: Optional[List[TransportBidSchema]] = None

    class Config:
        from_attributes = True


# ============================================================
# ML PRICE PREDICTION
# ============================================================

class PricePredictRequestSchema(BaseModel):
    crop_name: str
    state: Optional[str] = "Punjab"
    season: Optional[str] = "Rabi"
    quality_grade: Optional[str] = "A"
    quantity_quintals: Optional[float] = 50.0


# ============================================================
# RATINGS / REVIEWS
# ============================================================

class RatingCreateSchema(BaseModel):
    order_id: Optional[int] = None
    reviewer_id: int
    reviewer_name: str
    reviewer_role: str
    target_type: str
    target_id: int
    rating_stars: int
    review_text: Optional[str] = None


class RatingSchema(RatingCreateSchema):
    id: int

    class Config:
        from_attributes = True


class RatingSummarySchema(BaseModel):
    target_type: str
    target_id: int
    average_rating: float
    total_reviews: int