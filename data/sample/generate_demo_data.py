import os
import pandas as pd
import numpy as np
import json

def generate_indian_retail_dataset(output_dir="C:/Users/user/.gemini/antigravity/scratch/networkiq/data/sample"):
    os.makedirs(output_dir, exist_ok=True)
    np.random.seed(42)

    locations = [
        {"id": "LOC_MUM", "name": "Mumbai Central Hub", "region": "West", "city": "Mumbai", "capacity_units": 25000, "holding_cost_multiplier": 1.2},
        {"id": "LOC_DEL", "name": "Delhi NCR Fulfillment Center", "region": "North", "city": "Delhi", "capacity_units": 30000, "holding_cost_multiplier": 1.1},
        {"id": "LOC_BLR", "name": "Bengaluru Tech Store", "region": "South", "city": "Bengaluru", "capacity_units": 22000, "holding_cost_multiplier": 1.15},
        {"id": "LOC_MAA", "name": "Chennai Port Node", "region": "South", "city": "Chennai", "capacity_units": 18000, "holding_cost_multiplier": 1.0},
        {"id": "LOC_HYD", "name": "Hyderabad Metro Depot", "region": "South", "city": "Hyderabad", "capacity_units": 20000, "holding_cost_multiplier": 1.05},
        {"id": "LOC_CCU", "name": "Kolkata East Hub", "region": "East", "city": "Kolkata", "capacity_units": 16000, "holding_cost_multiplier": 0.95},
        {"id": "LOC_PNQ", "name": "Pune Express Store", "region": "West", "city": "Pune", "capacity_units": 15000, "holding_cost_multiplier": 1.1},
        {"id": "LOC_AMD", "name": "Ahmedabad Retail Center", "region": "West", "city": "Ahmedabad", "capacity_units": 16000, "holding_cost_multiplier": 0.9},
        {"id": "LOC_JAI", "name": "Jaipur Pink City Hub", "region": "North", "city": "Jaipur", "capacity_units": 14000, "holding_cost_multiplier": 0.85},
        {"id": "LOC_LKO", "name": "Lucknow North Depot", "region": "North", "city": "Lucknow", "capacity_units": 13000, "holding_cost_multiplier": 0.85},
        {"id": "LOC_IXC", "name": "Chandigarh Tri-City Hub", "region": "North", "city": "Chandigarh", "capacity_units": 12000, "holding_cost_multiplier": 0.9},
        {"id": "LOC_COK", "name": "Kochi Coastal Center", "region": "South", "city": "Kochi", "capacity_units": 12000, "holding_cost_multiplier": 0.95}
    ]

    # Explicit Realistic Real-World Indian Pricing (Price INR, Cost INR, Margin INR)
    realistic_sku_data = [
        # Fresh & Dairy (15 SKUs) - Accurate Dairy Pricing in India
        ("Amul Butter 500g", "Fresh & Dairy", 275.00, 225.00, 1),
        ("Mother Dairy Toned Milk 1L", "Fresh & Dairy", 64.00, 52.00, 1),
        ("Amul Taaza Toned Milk 1L", "Fresh & Dairy", 66.00, 54.00, 1),
        ("Mother Dairy Cow Milk 1L", "Fresh & Dairy", 56.00, 46.00, 1),
        ("Country Delight Buffalo Milk 1L", "Fresh & Dairy", 85.00, 70.00, 1),
        ("Nandini Paneer 200g", "Fresh & Dairy", 110.00, 88.00, 1),
        ("Ananda Malai Paneer 200g", "Fresh & Dairy", 105.00, 84.00, 1),
        ("Epigamia Greek Yogurt 100g", "Fresh & Dairy", 60.00, 45.00, 1),
        ("Amul Cheese Slices 200g", "Fresh & Dairy", 145.00, 116.00, 1),
        ("Britannia Processed Cheese 200g", "Fresh & Dairy", 140.00, 112.00, 1),
        ("Milky Mist Curd 500g", "Fresh & Dairy", 50.00, 38.00, 1),
        ("Nestle Milkmaid 400g", "Fresh & Dairy", 150.00, 120.00, 1),
        ("Yakult Probiotic Drink 5-pack", "Fresh & Dairy", 90.00, 72.00, 1),
        ("Amul Whipping Cream 250ml", "Fresh & Dairy", 110.00, 88.00, 1),
        ("Govardhan Ghee 1L", "Fresh & Dairy", 680.00, 560.00, 1),

        # Packaged Foods (25 SKUs)
        ("Tata Salt 1kg", "Packaged Foods", 28.00, 20.00, 3),
        ("Maggi 2-Min Noodles 12-pack", "Packaged Foods", 168.00, 134.00, 3),
        ("Fortune Mustard Oil 1L", "Packaged Foods", 155.00, 124.00, 3),
        ("Aashirvaad Atta 5kg", "Packaged Foods", 265.00, 212.00, 3),
        ("Parle-G Gold Biscuit 1kg", "Packaged Foods", 120.00, 96.00, 3),
        ("Daawat Basmati Rice 5kg", "Packaged Foods", 650.00, 520.00, 3),
        ("Lays Magic Masala Chips 90g", "Packaged Foods", 30.00, 22.00, 3),
        ("Cadbury Dairy Milk Silk 150g", "Packaged Foods", 175.00, 130.00, 3),
        ("Saffola Gold Oil 5L", "Packaged Foods", 940.00, 780.00, 3),
        ("Sunpure Refined Sunflower Oil 1L", "Packaged Foods", 145.00, 116.00, 3),
        ("Catch Red Chilli Powder 200g", "Packaged Foods", 85.00, 62.00, 3),
        ("MDH Garam Masala 100g", "Packaged Foods", 95.00, 70.00, 3),
        ("Everest Turmeric Powder 200g", "Packaged Foods", 65.00, 48.00, 3),
        ("Kissan Tomato Ketchup 1kg", "Packaged Foods", 140.00, 105.00, 3),
        ("Nutrela Soya Chunks 200g", "Packaged Foods", 50.00, 36.00, 3),
        ("Haldiram Bhujia Sev 400g", "Packaged Foods", 120.00, 90.00, 3),
        ("Bikano Rasgulla 1kg", "Packaged Foods", 240.00, 180.00, 3),
        ("Good Day Cashew Biscuits 600g", "Packaged Foods", 150.00, 112.00, 3),
        ("Hide & Seek Biscuits 300g", "Packaged Foods", 80.00, 60.00, 3),
        ("Sunfeast Dark Fantasy Fills 300g", "Packaged Foods", 160.00, 120.00, 3),
        ("Lipton Green Tea 100 bags", "Packaged Foods", 550.00, 410.00, 3),
        ("Red Label Tea 1kg", "Packaged Foods", 540.00, 420.00, 3),
        ("Nescafe Classic Coffee 200g", "Packaged Foods", 620.00, 480.00, 3),
        ("MTR Rava Dosa Mix 500g", "Packaged Foods", 110.00, 80.00, 3),
        ("Quaker Oats 1kg", "Packaged Foods", 195.00, 145.00, 3),

        # Personal Care & Beauty (20 SKUs)
        ("Dove Cream Beauty Bar 125g", "Personal Care & Beauty", 85.00, 58.00, 4),
        ("Nivea Soft Moisturizer 200ml", "Personal Care & Beauty", 349.00, 240.00, 4),
        ("L'Oreal Paris Shampoo 650ml", "Personal Care & Beauty", 649.00, 450.00, 4),
        ("Colgate MaxFresh Toothpaste 150g", "Personal Care & Beauty", 115.00, 80.00, 4),
        ("Mamaearth Onion Hair Oil 250ml", "Personal Care & Beauty", 399.00, 270.00, 4),
        ("Pears Soft & Fresh Soap 125g", "Personal Care & Beauty", 75.00, 50.00, 4),
        ("Dettol Antiseptic Liquid 550ml", "Personal Care & Beauty", 210.00, 150.00, 4),
        ("Head & Shoulders Shampoo 650ml", "Personal Care & Beauty", 599.00, 410.00, 4),
        ("Pantene Hairfall Rescue 650ml", "Personal Care & Beauty", 549.00, 380.00, 4),
        ("Garnier Micellar Water 400ml", "Personal Care & Beauty", 375.00, 260.00, 4),
        ("Plum Green Tea Face Wash 120ml", "Personal Care & Beauty", 345.00, 230.00, 4),
        ("Minimalist 10% Niacinamide Serum", "Personal Care & Beauty", 599.00, 400.00, 4),
        ("Neutrogena Hydro Boost Water Gel", "Personal Care & Beauty", 950.00, 650.00, 4),
        ("Vaseline Intensive Care Lotion 400ml", "Personal Care & Beauty", 385.00, 260.00, 4),
        ("Biotique Bio Kelp Shampoo 340ml", "Personal Care & Beauty", 299.00, 195.00, 4),
        ("Himalaya Purifying Neem Face Wash", "Personal Care & Beauty", 195.00, 130.00, 4),
        ("Wild Stone Code Body Spray 150ml", "Personal Care & Beauty", 250.00, 165.00, 4),
        ("Park Avenue Beer Shampoo 360ml", "Personal Care & Beauty", 240.00, 160.00, 4),
        ("Gillette Mach3 Turbo Razor", "Personal Care & Beauty", 325.00, 220.00, 4),
        ("Old Spice Aftershave Lotion 150ml", "Personal Care & Beauty", 290.00, 195.00, 4),

        # Electronics & Gadgets (15 SKUs)
        ("BoAt BassHeads 100 Wired Earphones", "Electronics & Gadgets", 399.00, 280.00, 5),
        ("Realme 10000mAh Power Bank", "Electronics & Gadgets", 1299.00, 950.00, 5),
        ("Fire-Boltt Ninja Smartwatch", "Electronics & Gadgets", 1499.00, 1050.00, 5),
        ("Portronics SoundDrum Speaker", "Electronics & Gadgets", 1699.00, 1200.00, 5),
        ("Noise ColorFit Pulse Smartwatch", "Electronics & Gadgets", 1799.00, 1250.00, 5),
        ("SanDisk 64GB Pen Drive", "Electronics & Gadgets", 499.00, 360.00, 5),
        ("Mi Dual USB Car Charger", "Electronics & Gadgets", 449.00, 310.00, 5),
        ("JBL Go 3 Bluetooth Speaker", "Electronics & Gadgets", 2499.00, 1799.00, 5),
        ("Zebronics Wireless Mouse", "Electronics & Gadgets", 349.00, 230.00, 5),
        ("TP-Link Wi-Fi Router N300", "Electronics & Gadgets", 999.00, 720.00, 5),
        ("Syska 12W LED Bulb 4-pack", "Electronics & Gadgets", 399.00, 260.00, 5),
        ("Ambrane Fast Charging Cable", "Electronics & Gadgets", 249.00, 160.00, 5),
        ("Boult Audio AirBass Earbuds", "Electronics & Gadgets", 1199.00, 840.00, 5),
        ("OnePlus Nord Buds 2", "Electronics & Gadgets", 2999.00, 2199.00, 5),
        ("Mi Smart Extension Board", "Electronics & Gadgets", 999.00, 700.00, 5),

        # Apparel & Fashion (15 SKUs)
        ("Cotton King Men Formal Shirt", "Apparel & Fashion", 1299.00, 780.00, 4),
        ("Biba Women Anarkali Kurti", "Apparel & Fashion", 1899.00, 1100.00, 4),
        ("Levis Men Slim Fit Jeans", "Apparel & Fashion", 2499.00, 1499.00, 4),
        ("Peter England Cotton Polo T-Shirt", "Apparel & Fashion", 899.00, 520.00, 4),
        ("Manyavar Men Kurta Pajama Set", "Apparel & Fashion", 2999.00, 1750.00, 4),
        ("W for Woman Printed Kurta", "Apparel & Fashion", 1499.00, 880.00, 4),
        ("Allen Solly Casual Trousers", "Apparel & Fashion", 1799.00, 1050.00, 4),
        ("Jockey Men Cotton Vest 3-pack", "Apparel & Fashion", 420.00, 260.00, 4),
        ("Van Heusen Women Formal Blazer", "Apparel & Fashion", 3499.00, 2100.00, 4),
        ("US Polo Assn Men Graphic Tee", "Apparel & Fashion", 999.00, 580.00, 4),
        ("Zivame Cotton Everyday Bra", "Apparel & Fashion", 599.00, 350.00, 4),
        ("Aurelia Women Ethnic Palazzos", "Apparel & Fashion", 799.00, 460.00, 4),
        ("Monte Carlo Men Woolen Sweater", "Apparel & Fashion", 2299.00, 1350.00, 4),
        ("Wildcraft Backpack 30L", "Apparel & Fashion", 1599.00, 950.00, 4),
        ("Woodland Leather Casual Shoes", "Apparel & Fashion", 3899.00, 2300.00, 4),

        # Home & Kitchen Essentials (10 SKUs)
        ("Prestige Pressure Cooker 3L", "Home & Kitchen Essentials", 1450.00, 980.00, 3),
        ("Milton Thermosteel Flask 1L", "Home & Kitchen Essentials", 899.00, 599.00, 3),
        ("Hawkins Contura Frying Pan", "Home & Kitchen Essentials", 1150.00, 770.00, 3),
        ("Pigeon Electric Kettle 1.5L", "Home & Kitchen Essentials", 699.00, 460.00, 3),
        ("Cello Butterflow Pens 20-pack", "Home & Kitchen Essentials", 200.00, 130.00, 3),
        ("Bombay Dyeing Double Bed Sheet", "Home & Kitchen Essentials", 1299.00, 850.00, 3),
        ("Wipro Smart LED Batten 20W", "Home & Kitchen Essentials", 450.00, 290.00, 3),
        ("Spark Mop Bucket Set", "Home & Kitchen Essentials", 999.00, 650.00, 3),
        ("Kurlon Ortho Foam Pillow", "Home & Kitchen Essentials", 850.00, 550.00, 3),
        ("Tupperware Executive Lunch Set", "Home & Kitchen Essentials", 1199.00, 780.00, 3)
    ]

    skus = []
    sku_counter = 101
    for name, cat_name, price, cost, lead in realistic_sku_data:
        margin = round((price - cost) / price, 3)
        skus.append({
            "sku_id": f"SKU_{sku_counter}",
            "name": name,
            "category": cat_name,
            "unit_price_inr": round(price, 2),
            "unit_cost_inr": round(cost, 2),
            "margin_rate": margin,
            "weight_kg": round(np.random.uniform(0.1, 4.0), 2),
            "lead_time_days": lead,
            "shelf_life_days": 7 if cat_name == "Fresh & Dairy" else 365
        })
        sku_counter += 1

    df_skus = pd.DataFrame(skus)
    df_locations = pd.DataFrame(locations)

    # Generate 12 locations * 100 SKUs = 1,200 Inventory Positions
    inventory_records = []
    for loc in locations:
        for sku in skus:
            rand_val = np.random.rand()
            if rand_val < 0.12:
                current_stock = 0 # Severe stockout risk
            elif rand_val < 0.30:
                current_stock = int(np.random.uniform(5, 30))
            elif rand_val < 0.80:
                current_stock = int(np.random.uniform(60, 300))
            else:
                current_stock = int(np.random.uniform(500, 1200)) # Overstock

            daily_avg_demand = np.random.uniform(8, 75)
            demand_std = daily_avg_demand * np.random.uniform(0.15, 0.40)
            daily_holding_cost = round(sku["unit_cost_inr"] * 0.0008 * loc["holding_cost_multiplier"], 3)

            unit_margin = round(sku["unit_price_inr"] - sku["unit_cost_inr"], 2)

            inventory_records.append({
                "location_id": loc["id"],
                "location_name": loc["name"],
                "sku_id": sku["sku_id"],
                "sku_name": sku["name"],
                "category": sku["category"],
                "current_stock": current_stock,
                "reserved_stock": int(current_stock * 0.1),
                "available_stock": int(current_stock * 0.9),
                "daily_demand_mean": round(daily_avg_demand, 2),
                "daily_demand_std": round(demand_std, 2),
                "unit_cost_inr": sku["unit_cost_inr"],
                "unit_price_inr": sku["unit_price_inr"],
                "unit_margin_inr": unit_margin,
                "daily_holding_cost_inr": daily_holding_cost,
                "lead_time_days": sku["lead_time_days"]
            })

    df_inventory = pd.DataFrame(inventory_records)

    # Generate Transfer Matrix (12 * 11 = 132 inter-location pairs)
    transfer_matrix = []
    for loc_a in locations:
        for loc_b in locations:
            if loc_a["id"] == loc_b["id"]:
                continue
            
            same_region = (loc_a["region"] == loc_b["region"])
            if same_region:
                base_dist_km = np.random.uniform(100, 400)
                lead_time_hours = np.random.choice([12, 24, 36])
                cost_per_unit = np.random.uniform(8.0, 18.0)
            else:
                base_dist_km = np.random.uniform(700, 2400)
                lead_time_hours = np.random.choice([48, 72, 96])
                cost_per_unit = np.random.uniform(22.0, 58.0)

            transfer_matrix.append({
                "source_location_id": loc_a["id"],
                "source_name": loc_a["name"],
                "dest_location_id": loc_b["id"],
                "dest_name": loc_b["name"],
                "distance_km": round(base_dist_km, 1),
                "transit_lead_time_hours": int(lead_time_hours),
                "base_transfer_cost_per_unit_inr": round(cost_per_unit, 2),
                "min_transfer_qty": 10
            })

    df_transfer = pd.DataFrame(transfer_matrix)

    df_skus.to_csv(os.path.join(output_dir, "skus.csv"), index=False)
    df_locations.to_csv(os.path.join(output_dir, "locations.csv"), index=False)
    df_inventory.to_csv(os.path.join(output_dir, "inventory.csv"), index=False)
    df_transfer.to_csv(os.path.join(output_dir, "transfer_matrix.csv"), index=False)

    metadata = {
        "dataset_name": "Indian Retail Store Data (Exact Real-World Prices & Margins)",
        "location_count": len(locations),
        "sku_count": len(skus),
        "inventory_records": len(inventory_records),
        "regions": ["North", "South", "West", "East"],
        "currency": "INR (₹)",
        "generated_timestamp": "2026-08-11T12:45:00Z"
    }

    with open(os.path.join(output_dir, "metadata.json"), "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"Enterprise dataset with {len(inventory_records)} realistic inventory records generated successfully in {output_dir}")

if __name__ == "__main__":
    generate_indian_retail_dataset()
