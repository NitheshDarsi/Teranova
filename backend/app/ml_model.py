import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

class MandiPricePredictor:
    def __init__(self):
        self.is_trained = False
        self.model = None
        self._init_and_train_model()

    def _generate_synthetic_mandi_data(self):
        np.random.seed(42)
        crops = ["Wheat", "Paddy", "Tomatoes", "Onions", "Cotton", "Mustard", "Maize", "Potatoes"]
        states = ["Punjab", "Andhra Pradesh", "Maharashtra", "Haryana", "Gujarat", "Karnataka", "Uttar Pradesh", "Madhya Pradesh"]
        seasons = ["Kharif", "Rabi", "Zaid"]
        grades = ["A", "B", "C"]

        base_prices = {
            "Wheat": 2275,
            "Paddy": 2183,
            "Tomatoes": 1800,
            "Onions": 1950,
            "Cotton": 6620,
            "Mustard": 5650,
            "Maize": 2090,
            "Potatoes": 1400
        }

        data = []
        for _ in range(1200):
            crop = np.random.choice(crops)
            state = np.random.choice(states)
            season = np.random.choice(seasons)
            grade = np.random.choice(grades)
            volume = np.random.uniform(10, 500)
            moisture = np.random.uniform(8.0, 18.0)

            grade_mult = 1.15 if grade == "A" else (1.0 if grade == "B" else 0.85)
            season_mult = 1.05 if season == "Kharif" else (1.0 if season == "Rabi" else 0.95)
            moisture_penalty = 1.0 - max(0, (moisture - 12.0) * 0.02)

            base = base_prices[crop]
            noise = np.random.normal(0, base * 0.05)
            price = (base * grade_mult * season_mult * moisture_penalty) + noise

            data.append({
                "crop": crop,
                "state": state,
                "season": season,
                "grade": grade,
                "moisture": round(moisture, 1),
                "volume": round(volume, 1),
                "price": round(price, 2)
            })

        return pd.DataFrame(data)

    def _init_and_train_model(self):
        df = self._generate_synthetic_mandi_data()

        X = df[["crop", "state", "season", "grade", "moisture", "volume"]]
        y = df["price"]

        categorical_features = ["crop", "state", "season", "grade"]
        preprocessor = ColumnTransformer(
            transformers=[
                ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
            ],
            remainder="passthrough"
        )

        self.model = Pipeline(steps=[
            ("preprocessor", preprocessor),
            ("regressor", RandomForestRegressor(n_estimators=50, random_state=42))
        ])

        self.model.fit(X, y)
        self.is_trained = True

    def predict(self, crop: str, state: str = "Punjab", season: str = "Rabi", grade: str = "A", volume: float = 50.0):
        # Fallback values if inputs are missing or unaligned
        valid_crops = ["Wheat", "Paddy", "Tomatoes", "Onions", "Cotton", "Mustard", "Maize", "Potatoes"]
        norm_crop = next((c for c in valid_crops if c.lower() in crop.lower()), "Wheat")
        
        sample_df = pd.DataFrame([{
            "crop": norm_crop,
            "state": state,
            "season": season,
            "grade": grade,
            "moisture": 11.5,
            "volume": float(volume)
        }])

        predicted_base = float(self.model.predict(sample_df)[0])

        fair_suggested = round(predicted_base, 2)
        fair_min = round(fair_suggested * 0.95, 2)
        fair_max = round(fair_suggested * 1.08, 2)

        # Middleman Mandi Analysis
        # Middlemen cut farmer price by ~25% and mark up consumer price by ~35%
        mandi_cut_price = round(fair_suggested * 0.76, 2)
        retail_city_price = round(fair_suggested * 1.28, 2)
        
        farmer_extra_pct = round(((fair_suggested - mandi_cut_price) / mandi_cut_price) * 100, 1)
        buyer_savings_pct = round(((retail_city_price - fair_suggested) / retail_city_price) * 100, 1)

        demand_ratings = {
            "Wheat": "High (MSP Supported)",
            "Paddy": "Very High (Export Demand)",
            "Tomatoes": "Peak Dynamic",
            "Onions": "High Consumer Demand",
            "Cotton": "High Textile Demand",
            "Mustard": "Very High Oilseed Demand",
            "Maize": "Moderate Poultry Feed Demand",
            "Potatoes": "Steady Domestic"
        }

        # Dynamic monthly chart trend simulation
        monthly_trend = [
            {"month": "Apr", "price": round(fair_suggested * 0.92, 2)},
            {"month": "May", "price": round(fair_suggested * 0.95, 2)},
            {"month": "Jun", "price": round(fair_suggested * 0.98, 2)},
            {"month": "Jul", "price": round(fair_suggested * 1.01, 2)},
            {"month": "Aug", "price": round(fair_suggested, 2)},
            {"month": "Sep (Forecast)", "price": round(fair_suggested * 1.04, 2)},
            {"month": "Oct (Forecast)", "price": round(fair_suggested * 1.07, 2)},
        ]

        return {
            "crop": norm_crop,
            "state": state,
            "grade": grade,
            "fair_min": fair_min,
            "fair_max": fair_max,
            "suggested_price": fair_suggested,
            "mandi_cut_price": mandi_cut_price,
            "retail_city_price": retail_city_price,
            "farmer_extra_earning_pct": farmer_extra_pct,
            "buyer_savings_pct": buyer_savings_pct,
            "demand_status": demand_ratings.get(norm_crop, "High"),
            "historical_and_forecast_trend": monthly_trend
        }

predictor_instance = MandiPricePredictor()
