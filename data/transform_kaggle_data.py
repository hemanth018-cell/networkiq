"""
NetworkIQ — Real Kaggle Dataset Transformer
=============================================
Transforms two Kaggle datasets into the exact CSV schema required by NetworkIQ:

Dataset 1: Indian Store Data (100K rows, 2019-2023, sales & profit in ₹)
  - Kaggle: https://www.kaggle.com/datasets/siddiquif/indian-store-data
  - Provides: real India categories, regions, SKU names, sales, profit, quantities

Dataset 2: High-Dimensional Supply Chain Inventory Dataset
  - Kaggle: https://www.kaggle.com/datasets/pissarssouza/supply-chain-inventory-dataset  
  - Provides: SKU inventory levels, lead times, reorder points, stockout flags

Outputs (to data/sample/ to replace demo data):
  - skus.csv          — SKU master with real categories & pricing from Dataset 1
  - locations.csv     — 12 Indian hubs (North/South/East/West)
  - inventory.csv     — Per-location-SKU inventory from Dataset 2 + demand from Dataset 1
  - transfer_matrix.csv — Inter-hub routes with real distances

Usage:
  python transform_kaggle_data.py [--indian-store PATH] [--supply-chain PATH]

If no paths provided, script attempts to download via Kaggle API.
"""

import os
import sys
import json
import argparse
import numpy as np
import pandas as pd
from pathlib import Path

# ── Output directory ────────────────────────────────────────────────
OUT_DIR = Path("C:/Users/user/.gemini/antigravity/scratch/networkiq/data/sample")
OUT_DIR.mkdir(parents=True, exist_ok=True)

# ── 12 Indian Hub Locations (fixed for network) ──────────────────────
LOCATIONS = [
    {"id": "LOC_MUM", "name": "Mumbai Central Hub",         "region": "West",  "city": "Mumbai",      "capacity_units": 25000, "holding_cost_multiplier": 1.20},
    {"id": "LOC_DEL", "name": "Delhi NCR Fulfillment",      "region": "North", "city": "Delhi",       "capacity_units": 30000, "holding_cost_multiplier": 1.10},
    {"id": "LOC_BLR", "name": "Bengaluru Tech Store",       "region": "South", "city": "Bengaluru",   "capacity_units": 22000, "holding_cost_multiplier": 1.15},
    {"id": "LOC_MAA", "name": "Chennai Port Node",          "region": "South", "city": "Chennai",     "capacity_units": 18000, "holding_cost_multiplier": 1.00},
    {"id": "LOC_HYD", "name": "Hyderabad Metro Depot",      "region": "South", "city": "Hyderabad",   "capacity_units": 20000, "holding_cost_multiplier": 1.05},
    {"id": "LOC_CCU", "name": "Kolkata East Hub",           "region": "East",  "city": "Kolkata",     "capacity_units": 16000, "holding_cost_multiplier": 0.95},
    {"id": "LOC_PNQ", "name": "Pune Express Store",         "region": "West",  "city": "Pune",        "capacity_units": 15000, "holding_cost_multiplier": 1.10},
    {"id": "LOC_AMD", "name": "Ahmedabad Retail Center",    "region": "West",  "city": "Ahmedabad",   "capacity_units": 16000, "holding_cost_multiplier": 0.90},
    {"id": "LOC_JAI", "name": "Jaipur Pink City Hub",       "region": "North", "city": "Jaipur",      "capacity_units": 14000, "holding_cost_multiplier": 0.85},
    {"id": "LOC_LKO", "name": "Lucknow North Depot",        "region": "North", "city": "Lucknow",     "capacity_units": 13000, "holding_cost_multiplier": 0.85},
    {"id": "LOC_IXC", "name": "Chandigarh Tri-City Hub",    "region": "North", "city": "Chandigarh",  "capacity_units": 12000, "holding_cost_multiplier": 0.90},
    {"id": "LOC_COK", "name": "Kochi Coastal Center",       "region": "South", "city": "Kochi",       "capacity_units": 12000, "holding_cost_multiplier": 0.95},
]

# ── City→LocationID mapping (for Dataset 1 city-level mapping) ──────
CITY_TO_LOC = {
    "Mumbai": "LOC_MUM", "Delhi": "LOC_DEL", "Bengaluru": "LOC_BLR",
    "Bangalore": "LOC_BLR", "Chennai": "LOC_MAA", "Hyderabad": "LOC_HYD",
    "Kolkata": "LOC_CCU", "Pune": "LOC_PNQ", "Ahmedabad": "LOC_AMD",
    "Jaipur": "LOC_JAI", "Lucknow": "LOC_LKO", "Chandigarh": "LOC_IXC",
    "Kochi": "LOC_COK",
}

# Region→LocationIDs mapping
REGION_TO_LOCS = {
    "North": ["LOC_DEL", "LOC_JAI", "LOC_LKO", "LOC_IXC"],
    "South": ["LOC_BLR", "LOC_MAA", "LOC_HYD", "LOC_COK"],
    "West":  ["LOC_MUM", "LOC_PNQ", "LOC_AMD"],
    "East":  ["LOC_CCU"],
}

# ── Category → Shelf life & lead time defaults ──────────────────────
CATEGORY_PARAMS = {
    "Dairy":                 {"shelf_life_days": 7,   "lead_time_days": 1, "weight_kg": 1.0},
    "Fruits & Vegetables":   {"shelf_life_days": 5,   "lead_time_days": 1, "weight_kg": 0.5},
    "Fast Food":             {"shelf_life_days": 3,   "lead_time_days": 1, "weight_kg": 0.3},
    "Household":             {"shelf_life_days": 730, "lead_time_days": 3, "weight_kg": 2.0},
    "Furniture":             {"shelf_life_days": 730, "lead_time_days": 7, "weight_kg": 15.0},
    "Electric Appliances":   {"shelf_life_days": 730, "lead_time_days": 5, "weight_kg": 3.0},
    "Clothing":              {"shelf_life_days": 365, "lead_time_days": 4, "weight_kg": 0.5},
    "Stationery":            {"shelf_life_days": 365, "lead_time_days": 3, "weight_kg": 0.2},
    "Toys":                  {"shelf_life_days": 365, "lead_time_days": 4, "weight_kg": 1.2},
    "Personal Care":         {"shelf_life_days": 365, "lead_time_days": 3, "weight_kg": 0.3},
    "default":               {"shelf_life_days": 180, "lead_time_days": 3, "weight_kg": 1.0},
}

# ── Transfer matrix: hub-to-hub (distance in KM) ────────────────────
HUB_DISTANCES = {
    ("LOC_MUM", "LOC_DEL"): 1415, ("LOC_MUM", "LOC_BLR"): 984,
    ("LOC_MUM", "LOC_MAA"): 1338, ("LOC_MUM", "LOC_HYD"): 711,
    ("LOC_MUM", "LOC_CCU"): 2081, ("LOC_MUM", "LOC_PNQ"): 150,
    ("LOC_MUM", "LOC_AMD"): 524,  ("LOC_MUM", "LOC_JAI"): 1153,
    ("LOC_MUM", "LOC_LKO"): 1305, ("LOC_MUM", "LOC_IXC"): 1596,
    ("LOC_MUM", "LOC_COK"): 1661,
    ("LOC_DEL", "LOC_BLR"): 2150, ("LOC_DEL", "LOC_MAA"): 2176,
    ("LOC_DEL", "LOC_HYD"): 1575, ("LOC_DEL", "LOC_CCU"): 1491,
    ("LOC_DEL", "LOC_PNQ"): 1483, ("LOC_DEL", "LOC_AMD"): 950,
    ("LOC_DEL", "LOC_JAI"): 280,  ("LOC_DEL", "LOC_LKO"): 555,
    ("LOC_DEL", "LOC_IXC"): 252,  ("LOC_DEL", "LOC_COK"): 2822,
    ("LOC_BLR", "LOC_MAA"): 346,  ("LOC_BLR", "LOC_HYD"): 575,
    ("LOC_BLR", "LOC_CCU"): 1877, ("LOC_BLR", "LOC_PNQ"): 844,
    ("LOC_BLR", "LOC_AMD"): 1462, ("LOC_BLR", "LOC_JAI"): 1905,
    ("LOC_BLR", "LOC_LKO"): 2040, ("LOC_BLR", "LOC_IXC"): 2401,
    ("LOC_BLR", "LOC_COK"): 563,
    ("LOC_MAA", "LOC_HYD"): 630,  ("LOC_MAA", "LOC_CCU"): 1666,
    ("LOC_MAA", "LOC_COK"): 711,
    ("LOC_HYD", "LOC_CCU"): 1490, ("LOC_HYD", "LOC_COK"): 1395,
    ("LOC_CCU", "LOC_LKO"): 975,
    ("LOC_PNQ", "LOC_AMD"): 474,
    ("LOC_JAI", "LOC_LKO"): 594,  ("LOC_JAI", "LOC_IXC"): 312,
    ("LOC_LKO", "LOC_IXC"): 615,
}


def km_to_cost(km: float) -> float:
    """Realistic cost per unit for inter-hub transfer (₹/unit)."""
    if km < 300:   return 6.0
    if km < 600:   return 10.0
    if km < 1000:  return 15.0
    if km < 1500:  return 20.0
    if km < 2000:  return 26.0
    return 32.0


def km_to_hours(km: float) -> int:
    speed_kmph = 55
    buffer = 4
    return int(km / speed_kmph) + buffer


def build_transfer_matrix() -> pd.DataFrame:
    rows = []
    loc_ids = [l["id"] for l in LOCATIONS]
    loc_names = {l["id"]: l["name"] for l in LOCATIONS}
    for src in loc_ids:
        for dst in loc_ids:
            if src == dst:
                continue
            key = (src, dst) if (src, dst) in HUB_DISTANCES else (dst, src)
            dist = HUB_DISTANCES.get(key, 1200)
            rows.append({
                "source_location_id": src,
                "source_name": loc_names[src],
                "dest_location_id": dst,
                "dest_name": loc_names[dst],
                "distance_km": dist,
                "transit_lead_time_hours": km_to_hours(dist),
                "base_transfer_cost_per_unit_inr": km_to_cost(dist),
                "min_transfer_qty": 10,
            })
    return pd.DataFrame(rows)


def download_via_kaggle_api():
    """Try to download datasets using the Kaggle CLI."""
    try:
        import kaggle
        data_dir = Path("C:/Users/user/.gemini/antigravity/scratch/networkiq/data/kaggle_raw")
        data_dir.mkdir(parents=True, exist_ok=True)
        
        print("Downloading Indian Store Data dataset...")
        kaggle.api.dataset_download_files(
            "siddiquif/indian-store-data",
            path=str(data_dir / "indian_store"),
            unzip=True
        )
        
        print("Downloading Supply Chain Inventory dataset...")
        kaggle.api.dataset_download_files(
            "pissarssouza/supply-chain-inventory-dataset",
            path=str(data_dir / "supply_chain"),
            unzip=True
        )
        return data_dir
    except Exception as e:
        print(f"Kaggle API download failed: {e}")
        return None


def find_csv_file(directory: Path, keywords: list) -> Path | None:
    """Find a CSV file in a directory matching any of the keywords."""
    if not directory.exists():
        return None
    for f in directory.rglob("*.csv"):
        name_lower = f.name.lower()
        if any(kw in name_lower for kw in keywords):
            return f
    # fallback: any CSV
    csvs = list(directory.rglob("*.csv"))
    return csvs[0] if csvs else None


def process_indian_store_data(filepath: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Parse Indian Store Data CSV.
    Expected columns (may vary): Order ID, Order Date, Ship Date, Ship Mode,
    Customer ID, Segment, City Type, Region, State/City, Product ID, Category,
    Sub-Category, Product Name, Sales, Quantity, Discount, Profit
    
    Returns: (sku_summary_df, sales_by_loc_sku_df)
    """
    print(f"Reading Indian Store Data from: {filepath}")
    df = pd.read_csv(filepath, encoding='utf-8', low_memory=False)
    df.columns = [c.strip().lower().replace(' ', '_').replace('-', '_') for c in df.columns]
    
    print(f"  Columns: {list(df.columns)}")
    print(f"  Rows: {len(df)}")
    
    # Flexible column name resolution
    def find_col(df, candidates):
        for c in candidates:
            if c in df.columns:
                return c
        return None
    
    col_sales    = find_col(df, ['sales', 'sale_amount', 'revenue', 'amount'])
    col_profit   = find_col(df, ['profit', 'profit_amount', 'margin'])
    col_qty      = find_col(df, ['quantity', 'qty', 'units', 'quantity_sold'])
    col_product  = find_col(df, ['product_name', 'product', 'item', 'item_name', 'name'])
    col_prod_id  = find_col(df, ['product_id', 'item_id', 'sku_id', 'sku', 'id'])
    col_category = find_col(df, ['category', 'category_of_goods', 'product_category', 'cat'])
    col_subcategory = find_col(df, ['sub_category', 'subcategory', 'sub_cat'])
    col_region   = find_col(df, ['region', 'zone'])
    col_city     = find_col(df, ['city', 'location', 'store_location'])
    col_city_type= find_col(df, ['city_type', 'tier', 'store_type'])
    col_date     = find_col(df, ['order_date', 'date', 'sale_date', 'trans_date'])
    col_discount = find_col(df, ['discount', 'disc', 'discount_pct'])
    
    # Coerce numerics
    for col in [col_sales, col_profit, col_qty, col_discount]:
        if col and col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
    
    # Filter to realistic rows
    if col_sales:
        df = df[df[col_sales] > 0]
    
    # Build SKU aggregates
    group_cols = [c for c in [col_prod_id, col_product, col_category, col_subcategory] if c]
    if not group_cols:
        raise ValueError("Cannot find product columns in dataset")
    
    sku_agg = df.groupby(group_cols).agg(
        total_sales=(col_sales, 'sum') if col_sales else ('sales', 'sum'),
        total_profit=(col_profit, 'sum') if col_profit else ('profit', 'sum'),
        total_qty=(col_qty, 'sum') if col_qty else ('quantity', 'sum'),
        avg_discount=(col_discount, 'mean') if col_discount else ('discount', 'mean'),
        num_orders=('_'.join(group_cols[:1]), 'count')
    ).reset_index()
    
    # Compute unit price = total_sales / total_qty
    sku_agg['unit_price_inr'] = (sku_agg['total_sales'] / sku_agg['total_qty'].clip(lower=1)).round(2)
    sku_agg['unit_cost_inr']  = ((sku_agg['total_sales'] - sku_agg['total_profit']) / sku_agg['total_qty'].clip(lower=1)).round(2)
    sku_agg['unit_margin_inr']= (sku_agg['total_profit'] / sku_agg['total_qty'].clip(lower=1)).round(2)
    sku_agg['margin_rate']    = (sku_agg['unit_margin_inr'] / sku_agg['unit_price_inr'].clip(lower=1)).round(4)
    
    # Filter: price > 5, cost > 0, margin > 0
    sku_agg = sku_agg[
        (sku_agg['unit_price_inr'] > 5) &
        (sku_agg['unit_cost_inr'] > 0) &
        (sku_agg['unit_margin_inr'] > 0)
    ].copy()
    
    # Assign canonical category
    def normalize_category(cat_val):
        if pd.isna(cat_val):
            return "General"
        cat_val = str(cat_val).strip()
        for key in CATEGORY_PARAMS:
            if key.lower() in cat_val.lower() or cat_val.lower() in key.lower():
                return key
        return cat_val.title()
    
    cat_col = col_category or (col_subcategory if col_subcategory else group_cols[-1])
    sku_agg['category'] = sku_agg[cat_col].apply(normalize_category)
    
    # Rename product columns
    name_col = col_product or col_prod_id or group_cols[0]
    id_col   = col_prod_id or col_product or group_cols[0]
    sku_agg.rename(columns={name_col: 'sku_name_raw', id_col: 'sku_id_raw'}, inplace=True)
    
    # Select top 100 SKUs by total sales (for manageable demo)
    sku_agg = sku_agg.nlargest(100, 'total_sales').reset_index(drop=True)
    sku_agg['sku_id']   = [f"SKU_{101 + i}" for i in range(len(sku_agg))]
    sku_agg['sku_name'] = sku_agg['sku_name_raw'].astype(str).str[:60].str.strip()
    
    # Add category params
    sku_agg['shelf_life_days'] = sku_agg['category'].apply(
        lambda c: CATEGORY_PARAMS.get(c, CATEGORY_PARAMS['default'])['shelf_life_days']
    )
    sku_agg['lead_time_days'] = sku_agg['category'].apply(
        lambda c: CATEGORY_PARAMS.get(c, CATEGORY_PARAMS['default'])['lead_time_days']
    )
    sku_agg['weight_kg'] = sku_agg['category'].apply(
        lambda c: CATEGORY_PARAMS.get(c, CATEGORY_PARAMS['default'])['weight_kg']
    )
    
    # Build sales by region/location
    region_sales = None
    if col_region and col_qty and col_sales:
        region_sales = df.groupby([
            col_prod_id or col_product, col_region
        ]).agg(
            regional_sales=(col_sales, 'sum'),
            regional_qty=(col_qty, 'sum')
        ).reset_index()
        region_sales.columns = ['sku_id_raw', 'region', 'regional_sales', 'regional_qty']
    
    return sku_agg, region_sales


def process_supply_chain_data(filepath: Path) -> pd.DataFrame:
    """
    Parse High-Dimensional Supply Chain Inventory Dataset.
    Expected columns: SKU_ID, Warehouse_ID/Region, On_Hand_Inventory,
    Lead_Time_Days, Reorder_Point, Stockout_Flag, Unit_Cost, Unit_Price,
    Daily_Demand_Mean, Daily_Demand_Std, etc.
    
    Returns: cleaned inventory-level dataframe
    """
    print(f"Reading Supply Chain Inventory from: {filepath}")
    df = pd.read_csv(filepath, encoding='utf-8', low_memory=False)
    df.columns = [c.strip().lower().replace(' ', '_').replace('-', '_') for c in df.columns]
    
    print(f"  Columns: {list(df.columns)}")
    print(f"  Rows: {len(df)}")
    
    def find_col(df, candidates):
        for c in candidates:
            if c in df.columns:
                return c
        return None
    
    col_sku        = find_col(df, ['sku_id', 'sku', 'product_id', 'item_id'])
    col_warehouse  = find_col(df, ['warehouse_id', 'warehouse', 'region', 'store_id', 'location_id'])
    col_inventory  = find_col(df, ['on_hand_inventory', 'inventory', 'stock', 'current_stock', 'quantity_on_hand'])
    col_lead_time  = find_col(df, ['lead_time', 'lead_time_days', 'supplier_lead_time'])
    col_reorder    = find_col(df, ['reorder_point', 'reorder_level', 'safety_stock'])
    col_stockout   = find_col(df, ['stockout_flag', 'stockout', 'is_stockout'])
    col_unit_cost  = find_col(df, ['unit_cost', 'cost', 'cost_price'])
    col_unit_price = find_col(df, ['unit_price', 'price', 'sell_price', 'selling_price'])
    col_demand     = find_col(df, ['daily_demand_mean', 'demand', 'avg_daily_demand', 'mean_demand'])
    col_demand_std = find_col(df, ['daily_demand_std', 'demand_std', 'std_demand'])
    
    for col in [col_inventory, col_lead_time, col_reorder, col_unit_cost, col_unit_price, col_demand, col_demand_std]:
        if col and col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
    
    result = pd.DataFrame()
    if col_sku:    result['sc_sku_id']    = df[col_sku]
    if col_warehouse: result['sc_warehouse'] = df[col_warehouse]
    if col_inventory: result['inventory']  = df[col_inventory].clip(lower=0)
    if col_lead_time: result['sc_lead_time']= df[col_lead_time].clip(lower=1, upper=30).astype(int)
    if col_reorder:   result['reorder_pt'] = df[col_reorder].clip(lower=0)
    if col_stockout:  result['stockout']   = df[col_stockout].astype(int)
    if col_unit_cost: result['sc_unit_cost'] = df[col_unit_cost].clip(lower=0)
    if col_unit_price:result['sc_unit_price']= df[col_unit_price].clip(lower=0)
    if col_demand:    result['sc_demand']  = df[col_demand].clip(lower=0.1)
    if col_demand_std:result['sc_demand_std']= df[col_demand_std].clip(lower=0)
    
    return result


def assign_abc(price: float, demand: float) -> str:
    """Simple ABC classification by value velocity (price × demand)."""
    value = price * demand
    if value > 5000:  return "A"
    if value > 1000:  return "B"
    return "C"


def build_inventory_from_kaggle(sku_df: pd.DataFrame, sc_df: pd.DataFrame,
                                 region_sales: pd.DataFrame | None) -> pd.DataFrame:
    """
    Merge SKU data with supply chain inventory data to produce the full
    1,200-row inventory table (100 SKUs × 12 locations).
    """
    np.random.seed(42)
    rows = []
    loc_by_id = {l["id"]: l for l in LOCATIONS}
    
    for _, sku in sku_df.iterrows():
        sku_id   = sku['sku_id']
        sku_name = sku['sku_name']
        category = sku['category']
        price    = float(sku['unit_price_inr'])
        cost     = float(sku['unit_cost_inr'])
        margin   = float(sku['unit_margin_inr'])
        lead     = int(sku['lead_time_days'])
        
        # Pull supply chain row for this SKU if available
        sc_row = None
        if not sc_df.empty and 'sc_sku_id' in sc_df.columns:
            sc_matches = sc_df[sc_df['sc_sku_id'].astype(str) == str(sku_id)]
            if not sc_matches.empty:
                sc_row = sc_matches.iloc[0]
        
        for loc in LOCATIONS:
            loc_id  = loc["id"]
            loc_name= loc["name"]
            region  = loc["region"]
            
            # Base daily demand: use regional_qty if available, else from SKU aggregate
            base_demand = 0.0
            if region_sales is not None and 'region' in region_sales.columns:
                region_upper = region.capitalize()
                reg_row = region_sales[
                    (region_sales['sku_id_raw'].astype(str).str[:20] == str(sku.get('sku_id_raw', ''))[:20]) &
                    (region_sales['region'].str.lower() == region.lower())
                ]
                if not reg_row.empty:
                    base_demand = float(reg_row['regional_qty'].values[0]) / 365.0 / 4  # per day per hub
            
            if base_demand < 1:
                # Fallback: from total qty proportional to location capacity
                total_qty = float(sku.get('total_qty', 100))
                loc_capacity_weight = loc["capacity_units"] / sum(l["capacity_units"] for l in LOCATIONS)
                base_demand = max(1.0, total_qty / 365.0 * loc_capacity_weight)
            
            # Add noise
            demand_mean = round(base_demand * np.random.uniform(0.7, 1.4), 2)
            demand_std  = round(demand_mean * np.random.uniform(0.15, 0.35), 2)
            
            # Supply chain inventory
            if sc_row is not None:
                current_stock = int(sc_row.get('inventory', demand_mean * np.random.randint(0, 25)))
                sc_lead = int(sc_row.get('sc_lead_time', lead))
            else:
                # Random stock profile: ~30% stockouts, ~20% overstock, rest normal
                roll = np.random.random()
                if roll < 0.30:
                    current_stock = 0  # stockout
                elif roll < 0.50:
                    current_stock = int(demand_mean * np.random.uniform(15, 30))  # overstock
                else:
                    current_stock = int(demand_mean * np.random.uniform(2, 10))   # normal
                sc_lead = lead
            
            reserved  = int(current_stock * 0.10)
            available = max(0, current_stock - reserved)
            
            # Stockout risk score
            if current_stock == 0:
                stockout_risk = 100.0
            elif current_stock < demand_mean * sc_lead:
                stockout_risk = round(100 - (current_stock / (demand_mean * sc_lead + 1)) * 100, 1)
            else:
                stockout_risk = round(max(0, 20 - (current_stock / demand_mean) * 2), 1)
            
            # Overstock risk
            overstock_days = current_stock / max(demand_mean, 0.1)
            overstock_risk = round(min(100, max(0, (overstock_days - 14) * 3)), 1)
            
            safety_stock = round(demand_mean * sc_lead * 1.5, 1)
            holding_cost = round(cost * 0.0008 * loc["holding_cost_multiplier"], 4)
            abc_class    = assign_abc(price, demand_mean)
            
            rows.append({
                "location_id":             loc_id,
                "location_name":           loc_name,
                "sku_id":                  sku_id,
                "sku_name":                sku_name,
                "category":                category,
                "current_stock":           current_stock,
                "reserved_stock":          reserved,
                "available_stock":         available,
                "daily_demand_mean":       demand_mean,
                "daily_demand_std":        demand_std,
                "unit_cost_inr":           cost,
                "unit_price_inr":          price,
                "unit_margin_inr":         margin,
                "daily_holding_cost_inr":  holding_cost,
                "lead_time_days":          sc_lead,
                "stockout_risk_score":     stockout_risk,
                "overstock_risk_score":    overstock_risk,
                "safety_stock_target":     safety_stock,
                "abc_class":               abc_class,
            })
    
    return pd.DataFrame(rows)


def save_skus(sku_df: pd.DataFrame):
    skus = sku_df[['sku_id', 'sku_name', 'category', 'unit_price_inr', 'unit_cost_inr',
                   'margin_rate', 'weight_kg', 'lead_time_days', 'shelf_life_days']].copy()
    skus.rename(columns={'sku_name': 'name'}, inplace=True)
    out = OUT_DIR / "skus.csv"
    skus.to_csv(out, index=False)
    print(f"✅ Saved {len(skus)} SKUs → {out}")


def save_locations():
    df = pd.DataFrame(LOCATIONS)
    out = OUT_DIR / "locations.csv"
    df.to_csv(out, index=False)
    print(f"✅ Saved {len(df)} locations → {out}")


def save_inventory(inv_df: pd.DataFrame):
    out = OUT_DIR / "inventory.csv"
    inv_df.to_csv(out, index=False)
    print(f"✅ Saved {len(inv_df)} inventory records → {out}")


def save_transfer_matrix():
    df = build_transfer_matrix()
    out = OUT_DIR / "transfer_matrix.csv"
    df.to_csv(out, index=False)
    print(f"✅ Saved {len(df)} transfer routes → {out}")


def print_summary(sku_df, inv_df):
    print("\n" + "="*60)
    print("📊 NETWORKIQ KAGGLE DATA TRANSFORMATION COMPLETE")
    print("="*60)
    print(f"  SKUs:             {len(sku_df)}")
    print(f"  Locations:        12")
    print(f"  Inventory rows:   {len(inv_df)}")
    print(f"  Transfer routes:  {12*11}")
    print(f"  Categories:       {sku_df['category'].nunique()}")
    print(f"\n  Price range:      ₹{sku_df['unit_price_inr'].min():.0f} – ₹{sku_df['unit_price_inr'].max():.0f}")
    print(f"  Avg margin rate:  {sku_df['margin_rate'].mean()*100:.1f}%")
    print(f"  Stockout records: {(inv_df['current_stock']==0).sum()} ({(inv_df['current_stock']==0).mean()*100:.1f}%)")
    print(f"  Overstock records:{(inv_df['overstock_risk_score']>60).sum()}")
    print(f"\n  Top 5 Categories:")
    for cat, cnt in sku_df['category'].value_counts().head(5).items():
        print(f"    {cat}: {cnt} SKUs")
    print("="*60)
    print(f"  Output: {OUT_DIR}")
    print("="*60)


def main():
    parser = argparse.ArgumentParser(description='Transform Kaggle datasets for NetworkIQ')
    parser.add_argument('--indian-store', type=str, help='Path to Indian Store Data CSV')
    parser.add_argument('--supply-chain', type=str, help='Path to Supply Chain Inventory CSV')
    parser.add_argument('--download', action='store_true', help='Auto-download from Kaggle API')
    args = parser.parse_args()
    
    indian_store_path = None
    supply_chain_path = None
    
    if args.indian_store:
        indian_store_path = Path(args.indian_store)
    if args.supply_chain:
        supply_chain_path = Path(args.supply_chain)
    
    # Try auto-discover from kaggle_raw dir
    kaggle_raw = Path("C:/Users/user/.gemini/antigravity/scratch/networkiq/data/kaggle_raw")
    
    if not indian_store_path:
        indian_dir = kaggle_raw / "indian_store"
        f = find_csv_file(indian_dir, ['indian', 'store', 'sales', 'retail'])
        if f:
            indian_store_path = f
            print(f"Auto-discovered Indian Store dataset: {f}")
    
    if not supply_chain_path:
        sc_dir = kaggle_raw / "supply_chain"
        f = find_csv_file(sc_dir, ['supply', 'chain', 'inventory', 'sku'])
        if f:
            supply_chain_path = f
            print(f"Auto-discovered Supply Chain dataset: {f}")
    
    # Try Kaggle API download
    if (not indian_store_path or not supply_chain_path) and args.download:
        print("Attempting Kaggle API download...")
        download_via_kaggle_api()
        # retry discovery
        if not indian_store_path:
            f = find_csv_file(kaggle_raw / "indian_store", ['indian', 'store', 'sales'])
            if f:
                indian_store_path = f
        if not supply_chain_path:
            f = find_csv_file(kaggle_raw / "supply_chain", ['supply', 'inventory'])
            if f:
                supply_chain_path = f
    
    if not indian_store_path or not indian_store_path.exists():
        print("\n❌ Indian Store Data CSV not found.")
        print("Please either:")
        print("  1. Upload via Settings → Dataset Upload → 'inventory' slot")
        print("  2. Run: python transform_kaggle_data.py --indian-store <path_to_csv>")
        print("  3. Run: python transform_kaggle_data.py --download  (requires kaggle.json API key)")
        print("\nDataset URL: https://www.kaggle.com/datasets/siddiquif/indian-store-data")
        sys.exit(1)
    
    # Process
    print(f"\n🔄 Processing Indian Store Data → {indian_store_path}")
    sku_df, region_sales = process_indian_store_data(indian_store_path)
    print(f"  Extracted {len(sku_df)} unique SKUs")
    
    sc_df = pd.DataFrame()
    if supply_chain_path and supply_chain_path.exists():
        print(f"\n🔄 Processing Supply Chain Inventory → {supply_chain_path}")
        sc_df = process_supply_chain_data(supply_chain_path)
        print(f"  Loaded {len(sc_df)} supply chain records")
    else:
        print("\n⚠ Supply Chain dataset not found — using demand-driven stock generation")
    
    # Build all outputs
    print("\n🔨 Building inventory matrix (100 SKUs × 12 locations)...")
    inv_df = build_inventory_from_kaggle(sku_df, sc_df, region_sales)
    
    # Save
    save_skus(sku_df)
    save_locations()
    save_inventory(inv_df)
    save_transfer_matrix()
    
    print_summary(sku_df, inv_df)
    print("\n✅ All files written. Restart the backend or click 'Reset & Re-optimize' to reload.")


if __name__ == "__main__":
    main()
