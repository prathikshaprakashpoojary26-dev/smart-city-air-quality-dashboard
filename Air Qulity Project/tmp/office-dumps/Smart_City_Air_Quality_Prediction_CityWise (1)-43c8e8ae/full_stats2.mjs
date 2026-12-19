import { readFileSync, writeFileSync } from "fs";

const lines = readFileSync(
  "c:/Air Qulity Project/.bob/tmp/office-dumps/Smart_City_Air_Quality_Prediction_CityWise (1)-43c8e8ae/data.txt",
  "utf8"
).trim().split("\n");

const CITIES = ["Delhi","Lucknow","Kolkata","Ahmedabad","Jaipur","Pune","Mumbai","Hyderabad","Chennai","Bengaluru"];
const AREAS  = ["Industrial","Transport Hub","Commercial","Residential","Green Zone"];

const makeBucket = () => ({ pm25:[],pm10:[],no2:[],so2:[],co:[],o3:[],aqi:[],traf:[],temp:[],hum:[],wind:[],pred:[],aqiCat:{} });

const cb = {};  CITIES.forEach(c => cb[c] = makeBucket());
const ab = {};  AREAS.forEach(a  => ab[a] = []);
const all = [];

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

  const city   = (rec["B"] || "").trim();
  const area   = (rec["E"] || "").trim();
  const pm25   = parseFloat(rec["G"])  || 0;
  const pm10   = parseFloat(rec["H"])  || 0;
  const no2    = parseFloat(rec["I"])  || 0;
  const so2    = parseFloat(rec["J"])  || 0;
  const co     = parseFloat(rec["K"])  || 0;
  const o3     = parseFloat(rec["L"])  || 0;
  const temp   = parseFloat(rec["M"])  || 0;
  const hum    = parseFloat(rec["N"])  || 0;
  const wind   = parseFloat(rec["O"])  || 0;
  const traf   = parseFloat(rec["Q"])  || 0;
  const aqi    = parseFloat(rec["R"])  || 0;
  const pred   = parseFloat(rec["T"])  || 0;
  const aqiCat = (rec["S"] || "").trim();

  if (ab[area]) ab[area].push(aqi);

  if (!cb[city]) continue;
  const b = cb[city];
  b.pm25.push(pm25); b.pm10.push(pm10); b.no2.push(no2);
  b.so2.push(so2);   b.co.push(co);     b.o3.push(o3);
  b.temp.push(temp); b.hum.push(hum);   b.wind.push(wind);
  b.traf.push(traf); b.aqi.push(aqi);   b.pred.push(pred);
  b.aqiCat[aqiCat] = (b.aqiCat[aqiCat] || 0) + 1;

  all.push({ city, area, pm25, pm10, no2, so2, co, o3, temp, hum, wind, traf, aqi, pred });
}

function stats(arr) {
  if (!arr.length) return {};
  const n = arr.length;
  const s = [...arr].sort((a, b) => a - b);
  const mean = arr.reduce((x, v) => x + v, 0) / n;
  const med  = n % 2 === 0 ? (s[n/2-1]+s[n/2])/2 : s[Math.floor(n/2)];
  const std  = Math.sqrt(arr.reduce((x,v)=>x+(v-mean)**2,0)/n);
  const q1   = s[Math.floor(n*0.25)];
  const q3   = s[Math.floor(n*0.75)];
  return {
    n, mean: +mean.toFixed(2), median: +med.toFixed(1),
    std: +std.toFixed(2), min: +s[0].toFixed(1), max: +s[n-1].toFixed(1),
    q1: +q1.toFixed(1), q3: +q3.toFixed(1), iqr: +(q3-q1).toFixed(1),
    skew: +(3*(mean-med)/std).toFixed(3)
  };
}

function corr(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((s,v)=>s+v,0)/n, my = ys.reduce((s,v)=>s+v,0)/n;
  const num = xs.reduce((s,v,i)=>s+(v-mx)*(ys[i]-my),0);
  const dx = Math.sqrt(xs.reduce((s,v)=>s+(v-mx)**2,0));
  const dy = Math.sqrt(ys.reduce((s,v)=>s+(v-my)**2,0));
  return +(num/(dx*dy)).toFixed(4);
}

const citySummary = {};
for (const [city, b] of Object.entries(cb)) {
  citySummary[city] = {
    aqi:  stats(b.aqi),  pm25: stats(b.pm25), pm10: stats(b.pm10),
    no2:  stats(b.no2),  co:   stats(b.co),   o3:   stats(b.o3),
    traf: stats(b.traf), hum:  stats(b.hum),  temp: stats(b.temp),
    pred: stats(b.pred), aqiCat: b.aqiCat
  };
}

const allAQI  = all.map(r=>r.aqi),  allPM25 = all.map(r=>r.pm25);
const allPM10 = all.map(r=>r.pm10), allNO2  = all.map(r=>r.no2);
const allSO2  = all.map(r=>r.so2),  allCO   = all.map(r=>r.co);
const allO3   = all.map(r=>r.o3),   allTraf = all.map(r=>r.traf);
const allHum  = all.map(r=>r.hum),  allTemp = all.map(r=>r.temp);
const allWind = all.map(r=>r.wind);

const correlations = {
  pm25: corr(allPM25,allAQI), pm10: corr(allPM10,allAQI),
  no2:  corr(allNO2, allAQI), so2:  corr(allSO2, allAQI),
  co:   corr(allCO,  allAQI), o3:   corr(allO3,  allAQI),
  traf: corr(allTraf,allAQI), hum:  corr(allHum, allAQI),
  temp: corr(allTemp,allAQI), wind: corr(allWind,allAQI)
};

const overall = {
  aqi:  stats(allAQI),  pm25: stats(allPM25), pm10: stats(allPM10),
  no2:  stats(allNO2),  so2:  stats(allSO2),  co:   stats(allCO),
  o3:   stats(allO3),   traf: stats(allTraf), hum:  stats(allHum),
  temp: stats(allTemp), wind: stats(allWind)
};

const areaAvg = {};
for (const [area, arr] of Object.entries(ab)) {
  if (arr.length) areaAvg[area] = +(arr.reduce((s,v)=>s+v,0)/arr.length).toFixed(1);
}

const globalCat = {};
all.forEach(r => {
  const cat = r.aqi<=50?"Good":r.aqi<=100?"Satisfactory":r.aqi<=200?"Moderate":r.aqi<=300?"Poor":r.aqi<=400?"Very Poor":"Severe";
  globalCat[cat] = (globalCat[cat]||0) + 1;
});

// Scatter: every 5th record = 1000 points
const scatter = all.filter((_,i)=>i%5===0).map(r=>({
  c:r.city, p:+r.pm25.toFixed(1), a:r.aqi,
  t:+r.traf.toFixed(1), h:+r.hum.toFixed(1), n:+r.no2.toFixed(1)
}));

// AQI trend: split each city's readings into 10 buckets (time proxy)
const cityTrend = {};
CITIES.forEach(city => {
  const aqis = cb[city].aqi;
  const chunk = Math.floor(aqis.length / 10);
  cityTrend[city] = Array.from({length:10}, (_,i)=>{
    const sl = aqis.slice(i*chunk,(i+1)*chunk);
    return sl.length ? +(sl.reduce((s,v)=>s+v,0)/sl.length).toFixed(1) : 0;
  });
});

const out = JSON.stringify({ citySummary, correlations, overall, areaAvg, globalCat, scatter, cityTrend });
writeFileSync("c:/Air Qulity Project/.bob/tmp/office-dumps/Smart_City_Air_Quality_Prediction_CityWise (1)-43c8e8ae/full_stats_out.json", out);
console.log("Done. Records:", all.length, "Scatter:", scatter.length);
