import { readFileSync } from "fs";

const lines = readFileSync(
  "c:/Air Qulity Project/.bob/tmp/office-dumps/Smart_City_Air_Quality_Prediction_CityWise (1)-43c8e8ae/data.txt",
  "utf8"
).trim().split("\n");

// We want per-city stats for: PM2.5(G), PM10(H), NO2(I), SO2(J), CO(K), O3(L), AQI(R), Traffic(Q), Temp(M), Humidity(N)
// Also for scatter: each record's AQI, PM2.5, PM10, NO2, Traffic, Humidity

const cityData = {}; // city -> arrays of values
const allRecords = []; // {city, pm25, pm10, no2, so2, co, o3, aqi, traffic, temp, humidity}

let colMap = null;

for (const line of lines) {
  if (!line.trim()) continue;
  const tabIdx = line.indexOf("\t");
  if (tabIdx === -1) continue;
  const header = line.slice(0, tabIdx);
  const cellPart = line.slice(tabIdx + 1);

  const sheetMatch = header.match(/\/([^/]+)\/row\[(\d+)\]/);
  if (!sheetMatch) continue;
  const sheet = sheetMatch[1];
  if (sheet !== "AirQualityData") continue;

  const rowNum = parseInt(sheetMatch[2]);

  const record = {};
  for (const cell of cellPart.split("\t")) {
    const eqIdx = cell.indexOf("=");
    if (eqIdx === -1) continue;
    const key = cell.slice(0, eqIdx);
    const val = cell.slice(eqIdx + 1);
    const col = key.replace(/\d+$/, "");
    record[col] = val;
  }

  if (rowNum === 1) {
    colMap = record;
    continue;
  }

  const city = record["B"] || "Unknown";
  const pm25 = parseFloat(record["G"]) || 0;
  const pm10 = parseFloat(record["H"]) || 0;
  const no2  = parseFloat(record["I"]) || 0;
  const so2  = parseFloat(record["J"]) || 0;
  const co   = parseFloat(record["K"]) || 0;
  const o3   = parseFloat(record["L"]) || 0;
  const temp = parseFloat(record["M"]) || 0;
  const hum  = parseFloat(record["N"]) || 0;
  const wind = parseFloat(record["O"]) || 0;
  const traf = parseFloat(record["Q"]) || 0;
  const aqi  = parseFloat(record["R"]) || 0;

  if (!cityData[city]) cityData[city] = { pm25:[], pm10:[], no2:[], so2:[], co:[], o3:[], aqi:[], traffic:[], temp:[], humidity:[], wind:[] };
  cityData[city].pm25.push(pm25);
  cityData[city].pm10.push(pm10);
  cityData[city].no2.push(no2);
  cityData[city].so2.push(so2);
  cityData[city].co.push(co);
  cityData[city].o3.push(o3);
  cityData[city].aqi.push(aqi);
  cityData[city].traffic.push(traf);
  cityData[city].temp.push(temp);
  cityData[city].humidity.push(hum);
  cityData[city].wind.push(wind);

  allRecords.push({ city, pm25, pm10, no2, so2, co, o3, aqi, traf, temp, hum, wind });
}

function stats(arr) {
  const n = arr.length;
  const sorted = [...arr].sort((a,b)=>a-b);
  const mean = arr.reduce((s,v)=>s+v,0)/n;
  const median = n%2===0 ? (sorted[n/2-1]+sorted[n/2])/2 : sorted[Math.floor(n/2)];
  const variance = arr.reduce((s,v)=>s+(v-mean)**2,0)/n;
  const std = Math.sqrt(variance);
  const min = sorted[0];
  const max = sorted[n-1];
  const q1 = sorted[Math.floor(n*0.25)];
  const q3 = sorted[Math.floor(n*0.75)];
  const iqr = q3 - q1;
  // skewness (Pearson)
  const skew = (3*(mean-median))/std;
  return { n, mean, median, std, min, max, q1, q3, iqr, skew, variance };
}

// Overall stats across all 5000 records
const allPM25  = allRecords.map(r=>r.pm25);
const allPM10  = allRecords.map(r=>r.pm10);
const allNO2   = allRecords.map(r=>r.no2);
const allSO2   = allRecords.map(r=>r.so2);
const allCO    = allRecords.map(r=>r.co);
const allO3    = allRecords.map(r=>r.o3);
const allAQI   = allRecords.map(r=>r.aqi);
const allTraf  = allRecords.map(r=>r.traf);
const allHum   = allRecords.map(r=>r.hum);
const allTemp  = allRecords.map(r=>r.temp);
const allWind  = allRecords.map(r=>r.wind);

const overall = {
  pm25: stats(allPM25), pm10: stats(allPM10), no2: stats(allNO2),
  so2: stats(allSO2), co: stats(allCO), o3: stats(allO3),
  aqi: stats(allAQI), traffic: stats(allTraf), humidity: stats(allHum),
  temp: stats(allTemp), wind: stats(allWind)
};

// Pearson correlation helper
function corr(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((s,v)=>s+v,0)/n;
  const my = ys.reduce((s,v)=>s+v,0)/n;
  const num = xs.reduce((s,v,i)=>s+(v-mx)*(ys[i]-my),0);
  const dx = Math.sqrt(xs.reduce((s,v)=>s+(v-mx)**2,0));
  const dy = Math.sqrt(ys.reduce((s,v)=>s+(v-my)**2,0));
  return num/(dx*dy);
}

const correlations = {
  pm25_aqi:  corr(allPM25, allAQI),
  pm10_aqi:  corr(allPM10, allAQI),
  no2_aqi:   corr(allNO2,  allAQI),
  so2_aqi:   corr(allSO2,  allAQI),
  co_aqi:    corr(allCO,   allAQI),
  o3_aqi:    corr(allO3,   allAQI),
  traf_aqi:  corr(allTraf, allAQI),
  hum_aqi:   corr(allHum,  allAQI),
  temp_aqi:  corr(allTemp, allAQI),
  wind_aqi:  corr(allWind, allAQI),
};

// Per-city summary stats for AQI
const cityStats = {};
for (const [city, d] of Object.entries(cityData)) {
  cityStats[city] = { aqi: stats(d.aqi), pm25: stats(d.pm25), traffic: stats(d.traffic), humidity: stats(d.humidity) };
}

// Sample scatter points: take every 10th record to get ~500 points (PM25 vs AQI, Traffic vs AQI)
const scatterSample = allRecords.filter((_,i)=>i%10===0).map(r=>({
  city: r.city, pm25: Math.round(r.pm25*10)/10,
  aqi: r.aqi, traf: Math.round(r.traf*10)/10,
  hum: Math.round(r.hum*10)/10, no2: Math.round(r.no2*10)/10
}));

console.log("=== OVERALL CENTRAL TENDENCY & SPREAD ===");
console.log(JSON.stringify(overall, null, 2));
console.log("=== CORRELATIONS WITH AQI ===");
console.log(JSON.stringify(correlations, null, 2));
console.log("=== PER-CITY AQI STATS ===");
console.log(JSON.stringify(cityStats, null, 2));
console.log("=== SCATTER SAMPLE (first 20) ===");
console.log(JSON.stringify(scatterSample.slice(0,20), null, 2));
console.log("SCATTER_TOTAL:", scatterSample.length);
