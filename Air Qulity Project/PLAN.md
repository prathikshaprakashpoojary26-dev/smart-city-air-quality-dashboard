# Smart City Air Quality Analytics & Prediction — Project Plan

> **Dataset:** `Smart_City_Air_Quality_Prediction_CityWise.xlsx`  
> **Scope:** 5,000 readings · 10 Indian cities · 50 monitoring stations · 21 variables  
> **Goal:** End-to-end data analytics, statistical testing, ML prediction, and interactive dashboard  
> **Duration:** 6 weeks · 6 phases · 20 modules

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Phase 1 — Data Setup & Understanding](#phase-1--data-setup--understanding)
3. [Phase 2 — Exploratory Data Analysis (EDA)](#phase-2--exploratory-data-analysis-eda)
4. [Phase 3 — Statistical Analysis](#phase-3--statistical-analysis)
5. [Phase 4 — Machine Learning](#phase-4--machine-learning)
6. [Phase 5 — Visualization Dashboard](#phase-5--visualization-dashboard)
7. [Phase 6 — Reporting & Delivery](#phase-6--reporting--delivery)
8. [File Map](#file-map)
9. [Dataset Column Reference](#dataset-column-reference)
10. [Key Findings Summary](#key-findings-summary)

---

## Project Structure

```
Air Quality Project/
│
├── data/
│   ├── Smart_City_Air_Quality_Prediction_CityWise.xlsx   ← raw dataset
│   └── cleaned_data.csv                                   ← output of Phase 1
│
├── notebooks/
│   ├── 01_data_loading.ipynb
│   ├── 02_eda.ipynb
│   ├── 03_statistics.ipynb
│   ├── 04_machine_learning.ipynb
│   └── 05_dashboard_prep.ipynb
│
├── scripts/
│   ├── m01_load_inspect.py
│   ├── m02_quality_check.py
│   ├── m03_clean_engineer.py
│   ├── m04_univariate.py
│   ├── m05_city_comparison.py
│   ├── m06_area_zone_analysis.py
│   ├── m07_correlation.py
│   ├── m08_descriptive_stats.py
│   ├── m09_anova.py
│   ├── m10_ttest.py
│   ├── m11_regression.py
│   ├── m12_feature_selection.py
│   ├── m13_linear_model.py
│   ├── m14_ensemble_models.py
│   ├── m15_feature_importance.py
│   └── m20_report_export.py
│
├── dashboard/
│   └── AirQuality_Dashboard.html                          ← interactive dashboard (all 7 pages)
│
├── models/
│   ├── linear_regression.pkl
│   ├── random_forest.pkl
│   └── xgboost_model.pkl
│
├── outputs/
│   ├── figures/                                           ← all saved chart PNGs
│   ├── stats_report.csv
│   └── final_report.pdf
│
├── requirements.txt                                       ← Python dependencies
└── PLAN.md                                                ← this file
```

---

## Phase 1 — Data Setup & Understanding

> **Duration:** Week 1 | **Scripts:** `m01` → `m03`

---

### Task 1.1 — Data Loading & Schema Inspection `[M1]`

**Goal:** Load all three sheets and understand every column before touching any data.

**Steps:**
- [ ] Load workbook with `pd.read_excel(..., sheet_name=None)`
- [ ] Print sheet names, row/column counts for each sheet
- [ ] Read `DataDictionary` sheet to map column letters to variable names
- [ ] Confirm `AirQualityData` has exactly **5,000 rows × 21 columns**
- [ ] Print `df.info()` — dtypes, non-null counts
- [ ] Print `df.head(5)` and `df.tail(5)`
- [ ] Save schema summary to `outputs/schema_report.txt`

**Expected Output:**
```
Sheets: AirQualityData, DataDictionary, CitySummary
AirQualityData: 5000 rows × 21 columns
Columns: Record_ID, City, Station_ID, Zone, Area_Type,
         Timestamp, PM2.5, PM10, NO2, SO2, CO, O3,
         Temperature, Humidity, Wind_Speed, Wind_Direction,
         Traffic_Index, AQI, AQI_Category,
         Predicted_AQI_Next_Day, Model_Confidence
```

**File:** `scripts/m01_load_inspect.py`

---

### Task 1.2 — Data Quality Check `[M2]`

**Goal:** Identify and document all data quality issues before cleaning.

**Steps:**
- [ ] Count null values per column: `df.isnull().sum()`
- [ ] Check for duplicate `Record_ID` values
- [ ] Validate AQI range: assert all values are between 0 and 500
- [ ] Validate `Timestamp` can be parsed as datetime
- [ ] Check `City` column for unexpected city names (should be exactly 10)
- [ ] Check `Area_Type` for unexpected categories (should be exactly 5)
- [ ] Check `AQI_Category` consistency with AQI numeric value
- [ ] Plot missing value heatmap with `missingno.matrix(df)`
- [ ] Save quality report to `outputs/quality_report.txt`

**Validation Rules:**
| Column | Rule |
|--------|------|
| AQI | 0 ≤ AQI ≤ 500 |
| PM2.5 | > 0 |
| City | One of 10 known cities |
| Area_Type | One of 5 known types |
| Humidity | 0 ≤ value ≤ 100 |
| Wind_Speed | ≥ 0 |

**File:** `scripts/m02_quality_check.py`

---

### Task 1.3 — Data Cleaning & Feature Engineering `[M3]`

**Goal:** Produce a clean, ML-ready DataFrame.

**Steps:**
- [ ] Convert `Timestamp` from Excel serial number to `datetime` using `pd.to_datetime`
- [ ] Extract `Hour`, `Day_of_Week`, `Month`, `Season` from `Timestamp`
- [ ] Label-encode categorical columns: `City` → `City_Code`, `Area_Type` → `Area_Code`, `Zone` → `Zone_Code`
- [ ] One-hot encode `Area_Type` for ML (5 binary columns)
- [ ] Cap PM2.5 and PM10 outliers at the 99th percentile (preserve originals in `PM25_raw`, `PM10_raw`)
- [ ] Create derived column: `AQI_Gap = Predicted_AQI_Next_Day − AQI`
- [ ] Create derived column: `PM_Ratio = PM2.5 / PM10`
- [ ] Create derived column: `AQI_Category_Num` (0=Good … 5=Severe) from `AQI_Category`
- [ ] Save cleaned DataFrame to `data/cleaned_data.csv`
- [ ] Print shape and first 3 rows of cleaned data

**New Columns After Engineering:**

| Column | Description |
|--------|-------------|
| `Hour` | Hour extracted from Timestamp |
| `Month` | Month extracted from Timestamp |
| `Season` | Winter / Summer / Monsoon / Post-Monsoon |
| `City_Code` | Encoded integer for City |
| `Area_Code` | Encoded integer for Area_Type |
| `AQI_Gap` | Predicted next-day − current AQI |
| `PM_Ratio` | PM2.5 / PM10 ratio |
| `AQI_Category_Num` | Ordinal: 0–5 |

**File:** `scripts/m03_clean_engineer.py`

---

## Phase 2 — Exploratory Data Analysis (EDA)

> **Duration:** Week 1–2 | **Scripts:** `m04` → `m07`

---

### Task 2.1 — Univariate Distribution Analysis `[M4]`

**Goal:** Understand the shape, spread, and skewness of each variable individually.

**Steps:**
- [ ] Plot histogram + KDE for: `AQI`, `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`
- [ ] Annotate each histogram with mean, median, std lines
- [ ] Print `scipy.stats.describe()` for each numeric column
- [ ] Print skewness and kurtosis for all variables
- [ ] Flag right-skewed variables (skew > 0.5) vs symmetric
- [ ] Save all plots to `outputs/figures/univariate/`

**Key Findings to Document:**
- AQI: mean=133, median=92.5, skew=+1.19 → strongly right-skewed
- PM2.5: mean=65, median=49.7, skew=+0.87 → right-skewed
- NO₂: mean=38.7, median=38.7, skew≈0 → near-symmetric
- O₃: skew≈−0.03 → symmetric

**File:** `scripts/m04_univariate.py`

---

### Task 2.2 — City-wise AQI Comparison `[M5]`

**Goal:** Rank and compare cities by AQI distribution.

**Steps:**
- [ ] Compute mean, median, std, IQR, min, max AQI per city using `groupby`
- [ ] Plot horizontal bar chart: average AQI ranked worst → best
- [ ] Plot box plot: AQI distribution per city (shows IQR, median, outliers)
- [ ] Plot violin plot: AQI shape per city
- [ ] Annotate box plots with median values
- [ ] Save all plots to `outputs/figures/city_comparison/`

**City AQI Reference (from dataset):**

| City | Mean AQI | Median | Std | IQR |
|------|----------|--------|-----|-----|
| Delhi | 234 | 241 | 130 | 219 |
| Lucknow | 191 | 163 | 116 | 213 |
| Kolkata | 165 | 122 | 111 | 177 |
| Ahmedabad | 145 | 109 | 96 | 148 |
| Jaipur | 139 | 102 | 97 | 136 |
| Pune | 101 | 76 | 72 | 66 |
| Mumbai | 99 | 76 | 68 | 60 |
| Hyderabad | 94 | 74 | 64 | 55 |
| Chennai | 88 | 68 | 57 | 55 |
| Bengaluru | 72 | 57 | 47 | 39 |

**File:** `scripts/m05_city_comparison.py`

---

### Task 2.3 — Area Type & Zone Analysis `[M6]`

**Goal:** Determine how the monitoring zone type affects AQI.

**Steps:**
- [ ] Compute average AQI per `Area_Type`
- [ ] Plot grouped bar chart: AQI by Area_Type
- [ ] Plot box plot: AQI split by Area_Type
- [ ] Plot heatmap: City × Area_Type (rows=cities, columns=area types, values=avg AQI)
- [ ] Compute average AQI per Zone (all 50 zones)
- [ ] Identify top 5 worst zones and top 5 cleanest zones across all cities
- [ ] Save all plots to `outputs/figures/area_zone/`

**Area Type AQI Reference:**

| Area Type | Avg AQI |
|-----------|---------|
| Industrial | ~179 |
| Transport Hub | ~166 |
| Commercial | ~120 |
| Residential | ~117 |
| Green Zone | ~94 |

**File:** `scripts/m06_area_zone_analysis.py`

---

### Task 2.4 — Correlation Heatmap `[M7]`

**Goal:** Identify which variables most strongly drive AQI.

**Steps:**
- [ ] Compute Pearson correlation matrix for all numeric columns: `df.corr()`
- [ ] Plot full annotated correlation heatmap with `seaborn.heatmap`
- [ ] Extract top-5 AQI correlations (positive and negative)
- [ ] Check multicollinearity: PM2.5 ↔ PM10 expected r ≈ 0.98
- [ ] Plot scatter matrix (pairplot) for top 6 variables
- [ ] Save heatmap to `outputs/figures/correlation_heatmap.png`

**Key Correlations (computed from full dataset):**

| Variable | r with AQI |
|----------|-----------|
| PM10 | +0.970 |
| PM2.5 | +0.968 |
| CO | +0.670 |
| NO₂ | +0.410 |
| SO₂ | +0.254 |
| Traffic Index | +0.166 |
| O₃ | −0.249 |
| Wind Speed | −0.257 |
| Humidity | −0.261 |
| Temperature | −0.370 |

**File:** `scripts/m07_correlation.py`

---

## Phase 3 — Statistical Analysis

> **Duration:** Week 2–3 | **Scripts:** `m08` → `m11`

---

### Task 3.1 — Descriptive Statistics Report `[M8]`

**Goal:** Produce a complete statistical summary of all variables.

**Steps:**
- [ ] Run `df.describe(percentiles=[.25,.5,.75,.90,.95,.99])` on all numeric columns
- [ ] Add skewness and kurtosis rows to the summary table
- [ ] Compute per-city descriptive stats for AQI and PM2.5
- [ ] Compare mean vs median for each variable — flag right-skewed
- [ ] Count how many readings exceed WHO PM2.5 limit (15 µg/m³)
- [ ] Count how many readings exceed WHO PM10 limit (45 µg/m³)
- [ ] Save full stats table to `outputs/stats_report.csv`

**WHO Exceedance Summary:**

| City | Avg PM2.5 | × WHO Limit |
|------|-----------|-------------|
| Delhi | 119.3 | 7.9× |
| Lucknow | 93.1 | 6.2× |
| Bengaluru | 34.1 | 2.3× |

**File:** `scripts/m08_descriptive_stats.py`

---

### Task 3.2 — Hypothesis Testing: ANOVA `[M9]`

**Goal:** Test whether AQI differs significantly across all 10 cities.

**Hypotheses:**
- H₀: Mean AQI is equal across all 10 cities
- H₁: At least one city has a significantly different mean AQI

**Steps:**
- [ ] Extract AQI arrays per city
- [ ] Run one-way ANOVA: `scipy.stats.f_oneway(*city_aqi_groups)`
- [ ] Print F-statistic and p-value
- [ ] If p < 0.05, reject H₀ and run post-hoc Tukey HSD
- [ ] Run Tukey HSD: `statsmodels.stats.multicomp.pairwise_tukeyhsd`
- [ ] Plot Tukey confidence interval chart
- [ ] Save ANOVA results to `outputs/anova_results.txt`

**Expected Result:** p < 0.001 → reject H₀ → cities differ significantly

**File:** `scripts/m09_anova.py`

---

### Task 3.3 — Hypothesis Testing: t-tests by Area Type `[M10]`

**Goal:** Test whether Industrial zones have significantly higher AQI than other area types.

**Tests to Run:**

| Test | Group A | Group B |
|------|---------|---------|
| t-test 1 | Industrial | Residential |
| t-test 2 | Industrial | Green Zone |
| t-test 3 | Transport Hub | Green Zone |
| t-test 4 | Commercial | Residential |

**Steps:**
- [ ] Extract AQI values per Area_Type
- [ ] Run independent samples t-test: `scipy.stats.ttest_ind(a, b, equal_var=False)`
- [ ] Compute Cohen's d effect size: `pingouin.compute_effsize`
- [ ] Classify effect: d < 0.2 small · 0.2–0.8 medium · > 0.8 large
- [ ] Save t-test results to `outputs/ttest_results.txt`

**Expected Result:** Industrial vs Green Zone: p < 0.001, Cohen's d ≈ 1.1 (large effect)

**File:** `scripts/m10_ttest.py`

---

### Task 3.4 — OLS Regression: AQI Drivers `[M11]`

**Goal:** Quantify the contribution of each variable to AQI using linear regression.

**Model:**
```
AQI ~ PM2.5 + PM10 + NO2 + SO2 + CO + O3
      + Temperature + Humidity + Wind_Speed
      + Traffic_Index + City_Code + Area_Code
```

**Steps:**
- [ ] Build design matrix X and target y = AQI
- [ ] Fit OLS model: `statsmodels.OLS(y, sm.add_constant(X)).fit()`
- [ ] Print model summary: R², adjusted R², F-statistic, AIC, BIC
- [ ] Print coefficient table: coefficient, std error, t-stat, p-value, CI
- [ ] Plot residual scatter plot (fitted vs residuals)
- [ ] Plot Q-Q plot of residuals for normality check
- [ ] Run Breusch-Pagan test for heteroscedasticity
- [ ] Save regression summary to `outputs/ols_regression_summary.txt`

**Expected Result:** R² > 0.95 · PM2.5 & PM10 largest +ve coefficients · Temperature −ve

**File:** `scripts/m11_regression.py`

---

## Phase 4 — Machine Learning

> **Duration:** Week 3–5 | **Scripts:** `m12` → `m15`

---

### Task 4.1 — Feature Selection & Train/Test Split `[M12]`

**Goal:** Prepare ML-ready feature matrix and target vector.

**Steps:**
- [ ] Load `data/cleaned_data.csv`
- [ ] Define feature set X (14 features):
  ```python
  features = ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3',
              'Temperature', 'Humidity', 'Wind_Speed',
              'Traffic_Index', 'City_Code', 'Area_Code',
              'Hour', 'Month']
  ```
- [ ] Define target y = `Predicted_AQI_Next_Day`
- [ ] Split: `train_test_split(X, y, test_size=0.2, random_state=42, stratify=city_col)`
- [ ] Apply `StandardScaler` on numeric features (fit on train only)
- [ ] Save scaler: `joblib.dump(scaler, 'models/scaler.pkl')`
- [ ] Print train/test shapes

**File:** `scripts/m12_feature_selection.py`

---

### Task 4.2 — Baseline Linear Regression Model `[M13]`

**Goal:** Establish a performance baseline.

**Steps:**
- [ ] Train `LinearRegression` on `X_train_scaled`
- [ ] Predict on `X_test_scaled`
- [ ] Compute: RMSE, MAE, R² using `sklearn.metrics`
- [ ] Plot actual vs predicted scatter (colour by city)
- [ ] Plot residual histogram
- [ ] Print 5-fold cross-validation R² scores
- [ ] Save model: `joblib.dump(lr_model, 'models/linear_regression.pkl')`
- [ ] Record metrics in comparison table

**File:** `scripts/m13_linear_model.py`

---

### Task 4.3 — Random Forest & XGBoost Models `[M14]`

**Goal:** Train advanced ensemble models for better prediction accuracy.

**Steps:**
- [ ] Train `RandomForestRegressor(n_estimators=200, max_depth=15, random_state=42)`
- [ ] Train `XGBRegressor(n_estimators=300, learning_rate=0.05, max_depth=6, random_state=42)`
- [ ] Evaluate both on test set: RMSE, MAE, R²
- [ ] Run 5-fold cross-validation for both: `cross_val_score(model, X, y, cv=5, scoring='r2')`
- [ ] Plot model comparison bar chart (RMSE and R² side by side)
- [ ] Save both models:
  ```python
  joblib.dump(rf_model,  'models/random_forest.pkl')
  joblib.dump(xgb_model, 'models/xgboost_model.pkl')
  ```
- [ ] Print model comparison table

**Expected Model Performance:**

| Model | RMSE | MAE | R² | CV Score |
|-------|------|-----|----|----------|
| Linear Regression | ~18–25 | ~12–18 | ~0.92 | ~0.91 |
| Random Forest | ~10–15 | ~7–11 | ~0.96 | ~0.95 |
| XGBoost | ~8–12 | ~5–9 | ~0.97+ | ~0.97 |

**File:** `scripts/m14_ensemble_models.py`

---

### Task 4.4 — Feature Importance & SHAP Explanation `[M15]`

**Goal:** Identify which features drive the AQI prediction and by how much.

**Steps:**
- [ ] Extract `feature_importances_` from Random Forest
- [ ] Extract `feature_importances_` from XGBoost
- [ ] Plot horizontal bar chart: top-10 features ranked by importance
- [ ] Run SHAP analysis on XGBoost:
  ```python
  import shap
  explainer = shap.TreeExplainer(xgb_model)
  shap_values = explainer.shap_values(X_test)
  shap.summary_plot(shap_values, X_test)
  ```
- [ ] Save SHAP summary plot to `outputs/figures/shap_summary.png`
- [ ] Confirm: PM2.5 and PM10 dominate (combined ~70–75%)

**File:** `scripts/m15_feature_importance.py`

---

## Phase 5 — Visualization Dashboard

> **Duration:** Week 5–6 | **Output:** `dashboard/AirQuality_Dashboard.html`

---

### Task 5.1 — City AQI Overview Panel `[M16]`

**Visualizations:**
- [ ] Ranked bar chart — Avg AQI all 10 cities (colour by severity)
- [ ] Stacked 100% bar — AQI category % per city
- [ ] AQI category pie chart (global distribution across all 5,000 readings)
- [ ] Area type average AQI bar chart
- [ ] KPI tiles: worst city, best city, global mean, max AQI recorded

---

### Task 5.2 — Pollutant Deep-Dive Panel `[M17]`

**Visualizations:**
- [ ] Radar chart — 6 pollutant averages per city
- [ ] City × Pollutant heatmap (colour = severity)
- [ ] PM2.5 horizontal bar chart with WHO 15 µg/m³ limit line
- [ ] PM10 horizontal bar chart with WHO 45 µg/m³ limit line
- [ ] Pollutant comparison table per city

---

### Task 5.3 — Scatter & Correlation Panel `[M18]`

**Visualizations:**
- [ ] PM2.5 vs AQI scatter (r = +0.968) with regression line
- [ ] Traffic Index vs AQI scatter (r = +0.166)
- [ ] NO₂ vs AQI scatter (r = +0.410)
- [ ] Humidity vs AQI scatter (r = −0.261)
- [ ] All 4 scatter plots colour-coded by city

---

### Task 5.4 — ML Prediction Panel `[M19]`

**Visualizations:**
- [ ] Actual vs Predicted AQI side-by-side bar chart per city
- [ ] Feature importance horizontal bar chart
- [ ] Residual distribution histogram
- [ ] Model comparison table (Linear vs RF vs XGBoost)
- [ ] ML pipeline diagram (5-stage flow)

---

### Task 5.5 — Future AQI Prediction by Zone `[M19b]`

**Visualizations:**
- [ ] City selector (10 city buttons)
- [ ] KPI tiles: worst zone, best zone, rising/falling zone count
- [ ] Multi-line projection chart: 5 zones × 5 time horizons (Current → 30 Days)
- [ ] Zone cards: current AQI + 4 projected values + progress bar
- [ ] Zone forecast table: AQI · Next Day · 7d · 14d · 30d · Risk Level
- [ ] Zone health advisories (Critical / Warning / Moderate / Good)

---

## Phase 6 — Reporting & Delivery

> **Duration:** Week 6 | **Script:** `m20`

---

### Task 6.1 — Final Report & Deliverables `[M20]`

**Steps:**
- [ ] Merge all analysis notebooks into one master notebook: `notebooks/final_analysis.ipynb`
- [ ] Run `nbconvert` to export notebook to PDF:
  ```bash
  jupyter nbconvert --to pdf notebooks/final_analysis.ipynb
  ```
- [ ] Write executive summary (1 page — key numbers only):
  - Worst city: Delhi (AQI 234, PM2.5 7.9× WHO limit)
  - Best city: Bengaluru (AQI 72)
  - Best ML model: XGBoost (R² > 0.97)
  - Critical finding: PM10 & PM2.5 alone explain 97% of AQI variance
- [ ] Deploy interactive Dash app:
  ```bash
  python dashboard/app.py
  ```
- [ ] Export 10-slide PPTX using `python-pptx`

**Final Deliverables Checklist:**

| Deliverable | File | Status |
|-------------|------|--------|
| Cleaned dataset | `data/cleaned_data.csv` | [ ] |
| Statistical report | `outputs/stats_report.csv` | [ ] |
| OLS regression summary | `outputs/ols_regression_summary.txt` | [ ] |
| Linear model | `models/linear_regression.pkl` | [ ] |
| Random Forest model | `models/random_forest.pkl` | [ ] |
| XGBoost model | `models/xgboost_model.pkl` | [ ] |
| Feature scaler | `models/scaler.pkl` | [ ] |
| Interactive dashboard | `dashboard/AirQuality_Dashboard.html` | [x] |
| Final notebook | `notebooks/final_analysis.ipynb` | [ ] |
| Final report PDF | `outputs/final_report.pdf` | [ ] |
| Presentation | `outputs/presentation.pptx` | [ ] |

---

## File Map

```
Phase 1  →  m01_load_inspect.py · m02_quality_check.py · m03_clean_engineer.py
Phase 2  →  m04_univariate.py · m05_city_comparison.py · m06_area_zone_analysis.py · m07_correlation.py
Phase 3  →  m08_descriptive_stats.py · m09_anova.py · m10_ttest.py · m11_regression.py
Phase 4  →  m12_feature_selection.py · m13_linear_model.py · m14_ensemble_models.py · m15_feature_importance.py
Phase 5  →  AirQuality_Dashboard.html (7 pages, all implemented)
Phase 6  →  m20_report_export.py
```

---

## Dataset Column Reference

| Column | Type | Description |
|--------|------|-------------|
| A: Record_ID | int | Unique reading ID |
| B: City | str | One of 10 Indian cities |
| C: Station_ID | str | Monitoring station code |
| D: Zone | str | Zone name within city |
| E: Area_Type | str | Industrial / Transport Hub / Commercial / Residential / Green Zone |
| F: Timestamp | float | Excel serial date-time |
| G: PM2.5 | float | Fine particulate matter (µg/m³) |
| H: PM10 | float | Coarse particulate matter (µg/m³) |
| I: NO2 | float | Nitrogen dioxide (µg/m³) |
| J: SO2 | float | Sulfur dioxide (µg/m³) |
| K: CO | float | Carbon monoxide (mg/m³) |
| L: O3 | float | Ground-level ozone (µg/m³) |
| M: Temperature | float | Air temperature (°C) |
| N: Humidity | float | Relative humidity (%) |
| O: Wind_Speed | float | Wind speed (m/s) |
| P: Wind_Direction | float | Wind direction (degrees) |
| Q: Traffic_Index | float | Composite traffic density (0–100) |
| R: AQI | int | Air Quality Index (Indian scale 0–500) |
| S: AQI_Category | str | Good / Satisfactory / Moderate / Poor / Very Poor / Severe |
| T: Predicted_AQI_Next_Day | float | ML-predicted next-day AQI |
| U: Model_Confidence | float | Prediction confidence score (0–1) |

---

## Key Findings Summary

| Finding | Value |
|---------|-------|
| Most polluted city | Delhi (Avg AQI = 234) |
| Cleanest city | Bengaluru (Avg AQI = 72) |
| Global mean AQI | 133.0 |
| Global median AQI | 92.5 (mean > median → right-skewed) |
| AQI skewness | +1.19 (all cities right-skewed except Delhi) |
| Strongest AQI predictor | PM10 (r = 0.970) |
| Second strongest | PM2.5 (r = 0.968) |
| Negative driver | Temperature (r = −0.370) |
| Traffic direct correlation | Weak (r = 0.166) |
| WHO PM2.5 limit exceedance | Every city exceeds 15 µg/m³ even at median |
| Delhi PM2.5 Q1 | 58 µg/m³ — 4× WHO limit at cleanest quartile |
| Worst single zone | Delhi — Okhla Industrial Area (AQI 315) |
| Best single zone | Bengaluru — Cubbon Park (AQI 45) |
| Expected XGBoost R² | > 0.97 |

---

*Last updated: 2026-12-17 | Dataset: Smart City Air Quality Prediction (Academic/Synthetic)*
