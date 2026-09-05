from app.database import engine, Base, SessionLocal
from app.models import User, Farmer, Product, Order, TransportBid, Rating

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    if db.query(User).first():
        print("Database already seeded!")
        db.close()
        return

    print("Seeding database with realistic Indian agricultural market data...")

    from app.main import hash_password
    default_pass = hash_password("pass123")

    # Create Users (RBAC Roles)
    users = [
User(
    id=1,
    name="Ramesh Kumar (Farmer)",
    role="farmer",
    phone="9876543210",
    village="Khanna",
    state="Punjab",
    language_pref="hi",
    password_hash=default_pass
),
User(
    id=2,
    name="Gurpreet Singh (CSC Agent)",
    role="agent",
    phone="9812345678",
    village="Khanna",
    state="Punjab",
    language_pref="pa",
    password_hash=default_pass
),
User(
    id=3,
    name="Ankit Sharma (Bulk Buyer)",
    role="buyer",
    phone="9988776655",
    village="New Delhi",
    state="Delhi",
    language_pref="en",
    password_hash=default_pass
),
User(
    id=4,
    name="Vikas Logistics (Transporter)",
    role="transporter",
    phone="9765432109",
    village="Ludhiana",
    state="Punjab",
    language_pref="hi",
    password_hash=default_pass
),
User(
    id=5,
    name="Srinivas Rao (Farmer)",
    role="farmer",
    phone="9440112233",
    village="Guntur",
    state="Andhra Pradesh",
    language_pref="te",
    password_hash=default_pass
),
User(
    id=6,
    name="Sunita Patil (Consumer)",
    role="buyer",
    phone="9123456789",
    village="Mumbai",
    state="Maharashtra",
    language_pref="mr",
    password_hash=default_pass
),    ]
    db.add_all(users)
    db.commit()

    # Create Farmers
    farmers = [
        Farmer(id=1, agent_id=2, name="Ramesh Kumar", phone="9876543210", village="Khanna", state="Punjab", bank_account_mock="SBIN000123456", total_acres=4.5),
        Farmer(id=2, agent_id=2, name="Harbhajan Singh", phone="9876543211", village="Samrala", state="Punjab", bank_account_mock="PUNB000987654", total_acres=6.0),
        Farmer(id=3, agent_id=2, name="Srinivas Rao", phone="9440112233", village="Guntur", state="Andhra Pradesh", bank_account_mock="HDFC000445566", total_acres=3.2),
        Farmer(id=4, agent_id=2, name="Baburao Shinde", phone="9822001122", village="Nashik", state="Maharashtra", bank_account_mock="MAHB000334455", total_acres=2.8)
    ]
    db.add_all(farmers)
    db.commit()

    # Create Products (Crops)
    products = [
        Product(
            id=1,
            farmer_id=1,
            farmer_name="Ramesh Kumar",
            crop_name="Sharbati Wheat",
            quantity_quintals=50.0,
            unit_price=2350.0,
            quality_grade="A",
            location="Khanna Mandi, Ludhiana",
            state="Punjab",
            harvest_date="2026-04-10",
            status="listed",
            pool_id="POOL-PB-WHEAT-01"
        ),
        Product(
            id=2,
            farmer_id=2,
            farmer_name="Harbhajan Singh",
            crop_name="Organic Sharbati Wheat",
            quantity_quintals=40.0,
            unit_price=2400.0,
            quality_grade="A",
            location="Samrala, Ludhiana",
            state="Punjab",
            harvest_date="2026-04-12",
            status="listed",
            pool_id="POOL-PB-WHEAT-01"
        ),
        Product(
            id=3,
            farmer_id=3,
            farmer_name="Srinivas Rao",
            crop_name="Sona Masoori Paddy",
            quantity_quintals=80.0,
            unit_price=2250.0,
            quality_grade="A",
            location="Tenali, Guntur",
            state="Andhra Pradesh",
            harvest_date="2026-05-01",
            status="listed",
            pool_id=None
        ),
        Product(
            id=4,
            farmer_id=4,
            farmer_name="Baburao Shinde",
            crop_name="Nashik Red Onions",
            quantity_quintals=65.0,
            unit_price=1850.0,
            quality_grade="B",
            location="Lasalgaon, Nashik",
            state="Maharashtra",
            harvest_date="2026-05-15",
            status="listed",
            pool_id=None
        ),
        Product(
            id=5,
            farmer_id=1,
            farmer_name="Ramesh Kumar",
            crop_name="Basmati 1121 Paddy",
            quantity_quintals=30.0,
            unit_price=3800.0,
            quality_grade="A",
            location="Khanna Mandi, Ludhiana",
            state="Punjab",
            harvest_date="2026-03-25",
            status="sold",
            pool_id=None
        )
    ]
    db.add_all(products)
    db.commit()

    # Create Orders
    orders = [
        Order(
            id=1,
            product_id=5,
            buyer_id=3,
            buyer_name="Ankit Sharma (Delhi Retailer)",
            quantity=30.0,
            price_per_quintal=3800.0,
            total_price=114000.0,
            freight_cost=2500.0,
            total_payable=116500.0,
            status="in_transit",
            otp_pickup="4821",
            otp_delivery="9302",
            weight_verified=1,
            packaging_intact=1,
            delivery_address="Azadpur Mandi Complex, New Delhi - 110033",
            pool_id="POOL-PB-WHEAT-01",
            transporter_id=4
        ),
        Order(
            id=2,
            product_id=1,
            buyer_id=6,
            buyer_name="Sunita Patil (Mumbai Co-Op Store)",
            quantity=50.0,
            price_per_quintal=2350.0,
            total_price=117500.0,
            freight_cost=2200.0,
            total_payable=119700.0,
            status="assigned",
            otp_pickup="5124",
            otp_delivery="6789",
            weight_verified=0,
            packaging_intact=0,
            delivery_address="Vashi APMC Complex, Navi Mumbai - 400703",
            pool_id="POOL-PB-WHEAT-01",
            transporter_id=4
        ),
        Order(
            id=3,
            product_id=2,
            buyer_id=3,
            buyer_name="Ankit Sharma (Delhi Retailer)",
            quantity=40.0,
            price_per_quintal=2400.0,
            total_price=96000.0,
            freight_cost=1800.0,
            total_payable=97800.0,
            status="placed",
            otp_pickup="1122",
            otp_delivery="3344",
            weight_verified=0,
            packaging_intact=0,
            delivery_address="Okhla Mandi, New Delhi - 110020",
            pool_id="POOL-PB-WHEAT-01",
            transporter_id=None
        ),
        Order(
            id=4,
            product_id=4,
            buyer_id=6,
            buyer_name="Sunita Patil (Consumer)",
            quantity=65.0,
            price_per_quintal=1850.0,
            total_price=120250.0,
            freight_cost=2800.0,
            total_payable=123050.0,
            status="placed",
            otp_pickup="7788",
            otp_delivery="9900",
            weight_verified=0,
            packaging_intact=0,
            delivery_address="Crawford Market, South Mumbai - 400001",
            pool_id=None,
            transporter_id=None
        )
    ]
    db.add_all(orders)
    db.commit()

    # Create Transport Bids
    bids = [
        TransportBid(
            id=1,
            order_id=1,
            transporter_id=4,
            transporter_name="Vikas Logistics",
            bid_amount=2500.0,
            vehicle_type="Eicher 14ft Truck",
            driver_phone="9765432109",
            status="accepted"
        ),
        TransportBid(
            id=2,
            order_id=2,
            transporter_id=4,
            transporter_name="Vikas Logistics",
            bid_amount=2200.0,
            vehicle_type="10-Wheeler Container",
            driver_phone="9765432109",
            status="accepted"
        ),
        TransportBid(
            id=3,
            order_id=3,
            transporter_id=4,
            transporter_name="GreenField Express",
            bid_amount=1750.0,
            vehicle_type="Tata Ace (1.5 Ton)",
            driver_phone="9876500112",
            status="pending"
        )
    ]
    db.add_all(bids)
    db.commit()

    # Create Initial Ratings
    ratings = [
        Rating(
            id=1,
            order_id=1,
            reviewer_id=3,
            reviewer_name="Ankit Sharma",
            reviewer_role="buyer",
            target_type="farmer",
            target_id=1,
            rating_stars=5,
            review_text="Exceptional quality Sharbati Wheat, grade A verified. Very honest seller!"
        ),
        Rating(
            id=2,
            order_id=1,
            reviewer_id=3,
            reviewer_name="Ankit Sharma",
            reviewer_role="buyer",
            target_type="transporter",
            target_id=4,
            rating_stars=5,
            review_text="Punctual freight delivery and pristine condition of bags. Highly recommended!"
        ),
        Rating(
            id=3,
            order_id=1,
            reviewer_id=1,
            reviewer_name="Ramesh Kumar",
            reviewer_role="farmer",
            target_type="transporter",
            target_id=4,
            rating_stars=5,
            review_text="Careful farm site loading and respectful driver."
        ),
        Rating(
            id=4,
            order_id=None,
            reviewer_id=6,
            reviewer_name="Sunita Patil",
            reviewer_role="buyer",
            target_type="farmer",
            target_id=2,
            rating_stars=4,
            review_text="Great organic wheat produce."
        )
    ]
    db.add_all(ratings)
    db.commit()

    print("Database seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_database()
