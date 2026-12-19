import { readFileSync, writeFileSync } from "fs";

const lines = readFileSync(
  "c:/Air Qulity Project/.bob/tmp/office-dumps/Smart_City_Air_Quality_Prediction_CityWise (1)-43c8e8ae/data.txt",
  "utf8"
).trim().split("\n");

// zone -> city -> { aqi[], pred[], pm25[], no2[], traffic[], area }
const data = {}; // keyed by "City||Zone"

for (const line of lines) {
  if (!line.trim()) continue;
  const m = line.match(/\/([^/]+)\/row\[(\d+)\]/);
  if (!m || m[1] !== "AirQualityData") continue;
  if (parseInt(m[2]) === 1) continue;

  const tab = line.indexOf("\t");
  if (tab === -1) continue;
  const rec = {};
  for (const cell of line.slice(tab + 1).split("\t")) {
    const eq = cell.indexOf("=");
    if (eq === -1) continue;
    rec[cell.slice(0, eq).replace(/\d+$/, "")] = cell.slice(eq + 1);
  }

  const city  = (rec["B"] || "").trim();
  const zone  = (rec["D"] || "").trim();
  const area  = (rec["E"] || "").trim();
  const pm25  = parseFloat(rec["G"]) || 0;
  const no2   = parseFloat(rec["I"]) || 0;
  const traf  = parseFloat(rec["Q"]) || 0;
  const aqi   = parseFloat(rec["R"]) || 0;
  const pred  = parseFloat(rec["T"]) || 0;
  const hum   = parseFloat(rec["N"]) || 0;
  const temp  = parseFloat(rec["M"]) || 0;

  if (!city || !zone) continue;
  const key = `${city}||${zone}`;
  if (!data[key]) data[key] = { city, zone, area, aqi:[], pred:[], pm25:[], no2:[], traf:[], hum:[], temp:[] };
  const b = data[key];
  b.aqi.push(aqi); b.pred.push(pred); b.pm25.push(pm25);
  b.no2.push(no2); b.traf.push(traf); b.hum.push(hum); b.temp.push(temp);
}

function avg(arr) { return arr.length ? +(arr.reduce((s,v)=>s+v,0)/arr.length).toFixed(1) : 0; }
function std(arr) {
  const m = arr.reduce((s,v)=>s+v,0)/arr.length;
  return +(Math.sqrt(arr.reduce((s,v)=>s+(v-m)**2,0)/arr.length)).toFixed(1);
}

const result = {};
for (const [key, b] of Object.entries(data)) {
  if (!result[b.city]) result[b.city] = [];
  const aqiMean = avg(b.aqi);
  const predMean = avg(b.pred);
  const trend = predMean > aqiMean + 10 ? "rising" : predMean < aqiMean - 10 ? "falling" : "stable";
  // Simple 7-day projected AQI: use linear extrapolation from actual->predicted
  const delta = predMean - aqiMean;
  const proj7  = +(aqiMean + delta * 1.5).toFixed(0);
  const proj14 = +(aqiMean + delta * 2.5).toFixed(0);
  const proj30 = +(aqiMean + delta * 4.0).toFixed(0);

  result[b.city].push({
    zone: b.zone,
    area: b.area,
    aqi: aqiMean,
    pred: predMean,
    pm25: avg(b.pm25),
    no2:  avg(b.no2),
    traf: avg(b.traf),
    hum:  avg(b.hum),
    temp: avg(b.temp),
    std:  std(b.aqi),
    trend,
    proj7:  Math.max(17, Math.min(500, proj7)),
    proj14: Math.max(17, Math.min(500, proj14)),
    proj30: Math.max(17, Math.min(500, proj30)),
    n: b.aqi.length
  });
}

// Sort zones within each city by avg AQI desc
for (const city of Object.keys(result)) {
  result[city].sort((a,b) => b.aqi - a.aqi);
}

writeFileSync(
  "c:/Air Qulity Project/.bob/tmp/office-dumps/Smart_City_Air_Quality_Prediction_CityWise (1)-43c8e8ae/zone_stats.json",
  JSON.stringify(result)
);
console.log("Done. Cities:", Object.keys(result).length);
Object.entries(result).forEach(([city, zones]) => {
  console.log(`  ${city}: ${zones.length} zones`);
});
