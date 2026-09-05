from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'farmer', 'agent', 'buyer', 'transporter'
    phone = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=True, default="password123")
    village = Column(String, nullable=True)
    state = Column(String, nullable=True)
    language_pref = Column(String, default="hi")  # 'hi', 'en', 'te', 'pa', 'mr'
    password_hash = Column(String, default="")

class Farmer(Base):
    __tablename__ = "farmers"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    village = Column(String, nullable=False)
    state = Column(String, nullable=False)
    bank_account_mock = Column(String, nullable=False)
    total_acres = Column(Float, default=2.5)

    products = relationship("Product", back_populates="farmer")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=False)
    farmer_name = Column(String, nullable=False)
    crop_name = Column(String, nullable=False)
    quantity_quintals = Column(Float, nullable=False)
    unit_price = Column(Float, nullable=False)  # price per quintal (INR)
    quality_grade = Column(String, default="A")  # 'A', 'B', 'C'
    location = Column(String, nullable=False)
    state = Column(String, nullable=False)
    harvest_date = Column(String, nullable=True)
    status = Column(String, default="listed")  # 'listed', 'pooled', 'sold'
    pool_id = Column(String, nullable=True)

    farmer = relationship("Farmer", back_populates="products")
    orders = relationship("Order", back_populates="product")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    buyer_name = Column(String, nullable=False)
    quantity = Column(Float, nullable=False)
    price_per_quintal = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    freight_cost = Column(Float, default=500.0)
    total_payable = Column(Float, nullable=False)
    status = Column(String, default="placed")  # 'placed', 'assigned', 'in_transit', 'delivered'
    otp_pickup = Column(String, nullable=False)
    otp_delivery = Column(String, nullable=False)
    delivery_address = Column(String, nullable=False)
    pool_id = Column(String, nullable=True)
    transporter_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    weight_verified = Column(Integer, default=0)
    packaging_intact = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="orders")
    bids = relationship("TransportBid", back_populates="order")

    @property
    def crop_name(self):
        return self.product.crop_name if self.product else "Sharbati Wheat"

    @property
    def pickup_location(self):
        return self.product.location if self.product else "Khanna Mandi, Ludhiana"

    @property
    def pickup_village(self):
        if self.product:
            loc = self.product.location
            st = self.product.state
            if st and st.lower() not in loc.lower():
                return f"{loc}, {st}"
            return loc
        return "Khanna Mandi, Ludhiana, Punjab"

class TransportBid(Base):
    __tablename__ = "transport_bids"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    transporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    transporter_name = Column(String, nullable=False)
    bid_amount = Column(Float, nullable=False)
    vehicle_type = Column(String, nullable=False)  # 'Tata Ace', 'Eicher 14ft', 'Container Truck'
    driver_phone = Column(String, nullable=False)
    status = Column(String, default="pending")  # 'pending', 'accepted', 'rejected'

    order = relationship("Order", back_populates="bids")

class Rating(Base):
    __tablename__ = "ratings"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reviewer_name = Column(String, nullable=False)
    reviewer_role = Column(String, nullable=False)  # 'buyer', 'farmer', 'transporter'
    target_type = Column(String, nullable=False)     # 'farmer', 'transporter'
    target_id = Column(Integer, nullable=False)       # farmer_id or transporter_id (user_id)
    rating_stars = Column(Integer, nullable=False)   # 1 to 5
    review_text = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
