/* EngCalc – mobile UI (dark instrument style) */
(function () {
  "use strict";
  const D = window.APPDATA, XL = window.XL;
  XL.setNames(D.names || {});
  const book = new XL.Book(D.sheets);
  const KEY = "engcalc.inputs.v1", HKEY = "engcalc.hints";
  let saved = {}, hints = false;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; hints = localStorage.getItem(HKEY) === "1"; } catch (e) { saved = {}; }
  for (const k in saved) { const i = k.lastIndexOf("!"); book.setInput(k.slice(0, i), k.slice(i + 1), saved[k]); }
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* memory only */ } };
  const persist = () => store(KEY, JSON.stringify(saved));

  const $ = s => document.querySelector(s);
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  };
  const svg = (p, w) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", w || "1.8"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.innerHTML = p; return s; };
  const ICON = {
    "Pumps": '<circle cx="11" cy="13" r="6.5"/><circle cx="11" cy="13" r="2"/><path d="M11 6.5h9v4.5"/>',
    "Piping": '<path d="M3 9h9a4 4 0 0 1 4 4v8"/><path d="M3 4h9a9 9 0 0 1 9 9v8"/>',
    "Vessels & Tanks": '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M7 9.5h10M7 14.5h10"/>',
    "Heat Transfer": '<rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M6.5 10.5h11M6.5 13.5h11"/>',
    "Process": '<path d="M9 3h6M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M7.5 15h9"/>',
    "Machine Design": '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    "Maintenance": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    "Energy & Utilities": '<path d="M13 2.5L4.5 14H11l-1 7.5L19.5 10H13z"/>',
    "Project": '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
    "Beams": '<path d="M5 4h14M5 20h14M12 4v16"/>',
    "Structural": '<path d="M3 21V4h18v17M3 12.5h18M12 4v17"/>',
    "Chemical Compatibility": '<path d="M12 3s6 7 6 11.2A6 6 0 0 1 6 14.2C6 10 12 3 12 3z"/>',
    "Insulation": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    "Unit Converter": '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
    "Structures": '<path d="M3 21V4h18v17M3 12.5h18M12 4v17"/>',
    "Project & Finance": '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
    "Unit Converters": '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
    "Materials & Insulation": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    "Utilities Plus": '<path d="M3 20h18M5 20V9l4 3V9l4 3V5h3l1 15"/><path d="M17 8h2"/>',
    "Site & Project": '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>',
    "Stress Analysis": '<path d="M3 9h18v6H3z"/><path d="M7 4v5M12 4v5M17 4v5M7 15v5M12 15v5M17 15v5"/>',
    "Steam": '<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A4 4 0 1 1 17 18z"/><path d="M9 21v-1M12 21v-1M15 21v-1"/>',
    "Welding": '<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7l-7 7 3 3 7-7"/><path d="M5 19l-2 2M8 21l-1-2M3 16l2 1"/>',
    "Home": '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    "About": '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    "Data": '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h6"/>'
  };
  const SHORT = { "Pumps": "Pump", "Piping": "Pipe", "Vessels & Tanks": "Vessel", "Heat Transfer": "Heat", "Process": "Process", "Machine Design": "Machine", "Maintenance": "Maint.", "Energy & Utilities": "Energy", "Project": "Project", "Beams": "Beam", "Structural": "Steel", "Chemical Compatibility": "Chemical", "Insulation": "Insul.", "Unit Converter": "Units", "Structures": "Steel", "Project & Finance": "Project", "Unit Converters": "Units", "Materials & Insulation": "Materials", "Utilities Plus": "Utility+", "Site & Project": "Site+", "Welding": "Welding", "Steam": "Steam", "Stress Analysis": "Stress" };
  const OK_I = '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/>', WARN_I = '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4M12 17v.01"/>', BAD_I = '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>', NEU_I = '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>';
  const iconFor = sc => sc === "ok" ? OK_I : sc === "warn" ? WARN_I : sc === "bad" ? BAD_I : NEU_I;
  const CHEV = '<path d="M9 6l6 6-6 6"/>';

  const view = $("#view"), titleEl = $("#title"), subEl = $("#sub"), back = $("#back"), resetB = $("#reset"), hintB = $("#hints"), dock = $("#dock");
  const order = D.order.filter(n => n !== "Data" && D.pages[n] && D.pages[n].type !== "data");
  const NAMES = {"P1": ["Pump Power & Type", "Shaft power, motor size & best pump type"], "P2": ["NPSH & Cavitation", "NPSH available vs required"], "P3": ["Affinity Laws (VFD)", "Speed change or impeller trim"], "P4": ["Pump Total Head", "System head build-up (TDH)"], "P5": ["Pump Specific Speed", "Impeller type & suction energy"], "PM": ["Pump & Motor Selection", "Complete pump, motor & pipe selection"], "PI1": ["Pipe Sizing", "By fluid & pipe material"], "PI2": ["Pipe Pressure Drop", "Darcy–Weisbach friction loss"], "PI3": ["Pipe Wall Thickness", "ASME B31.3 schedule selection"], "PI4": ["Thermal Expansion", "Free expansion & loop leg length"], "PI5": ["Pipe Test Pressure", "Hydro & pneumatic test (ASME B31.3)"], "V1": ["Pressure Vessel", "ASME VIII Div.1 shell & 2:1 head"], "V2": ["Storage Tank (API 650)", "Shell, bottom, roof & support structure"], "V3": ["Horizontal Tank Volume", "Liquid volume at any level"], "V4": ["Vertical Tank Volume", "Volume, fill & drain time"], "H1": ["Heat Balance", "Duty & utility flow"], "H2": ["Heat Exchanger Area", "LMTD, area & tube count"], "H3": ["Steam Consumption", "Steam needed for a heating duty"], "H4": ["Batch Heating / Cooling", "Time to reach target temperature"], "H5": ["Insulation Heat Loss", "Heat loss, surface temperature & savings"], "PR1": ["Control Valve – Liquid", "Cv / Kv with cavitation check"], "PR2": ["Control Valve – Gas", "Kv / Cv with choked-flow check"], "PR3": ["Safety Valve – Gas", "API 520 orifice, critical flow"], "PR4": ["Safety Valve – Liquid", "API 520 relief area"], "PR5": ["Compressor Power", "Stages, discharge temperature & motor"], "PR6": ["Gas Flow Conversion", "Actual ↔ Nm³/h, Sm³/h, SCFM, kg/h"], "PR7": ["Agitator Power", "Power, kW/m³ & tip speed"], "PR8": ["Stream Mixing", "Blended flow, concentration & temperature"], "PR9": ["Dilution", "Water needed to dilute a concentrate"], "M1": ["Motor Current & Protection", "Full-load current, breaker & starter"], "M2": ["Shaft Diameter", "Combined bending & torsion (ASME)"], "M3": ["Bearing Life (L10)", "Rating life & required capacity"], "M4": ["Bolt Torque & Preload", "Tightening torque for metric bolts"], "M5": ["V-Belt Drive", "Pulley size, belt length & wrap angle"], "M6": ["Gearbox & Coupling", "Ratio, torque & service factor"], "M7": ["Sling Tension", "Load per sling leg vs rated limit"], "M8": ["Lifting Beam (ISMB)", "Hoist beam section check"], "R1": ["MTBF, MTTR & Availability", "Reliability from the failure log"], "R2": ["OEE", "Availability × performance × quality"], "R3": ["Weibull & PM Interval", "B10 life & optimal replacement age"], "R4": ["Vibration Severity", "ISO 10816 zones A–D"], "R5": ["Spare Parts EOQ", "Order quantity, safety stock & reorder point"], "R6": ["Repair vs Replace", "Equivalent annual cost comparison"], "R7": ["Bearing Greasing", "Re-greasing interval & quantity"], "R8": ["Maintenance KPIs", "Benchmark against world class"], "R9": ["FMEA & Criticality", "RPN ranking for up to 25 items"], "E1": ["Air Leak Cost", "Compressed-air loss & yearly cost"], "E2": ["Steam Leak & Trap Loss", "Steam lost & annual cost"], "E3": ["Motor Upgrade Payback", "IE3 / IE4 saving & payback"], "E4": ["VFD Savings", "Throttle vs variable-speed control"], "E5": ["Boiler Efficiency", "Direct method & steam cost"], "E6": ["Cooling Tower Performance", "Range, approach & make-up water"], "E7": ["Chiller kW/TR & COP", "Chiller performance benchmark"], "E8": ["Fan & Blower Power", "Shaft & motor power"], "E9": ["Power-Factor Capacitor", "kVAR needed & current reduction"], "J1": ["NPV, IRR & Payback", "Investment appraisal"], "J2": ["Earned Value (EVM)", "CPI, SPI & forecast at completion"], "J3": ["Cost Estimate (Class 4–5)", "Six-tenths rule, cost index & Lang factor"], "J4": ["Man-hours to Duration", "Shutdown / project schedule"], "ST1": ["Beam & Channel Selection", "Point load + UDL, lightest section"], "ST2": ["Steel Weight BOM", "Sections, plates & pipes – up to 50 rows"], "CC1": ["Chemical Compatibility", "Pipe, flange & gasket materials"], "IN1": ["Insulation Design", "Type, thickness & material take-off"], "IN2": ["Insulation BOM", "Up to 30 pipelines"], "U1": ["Pressure Converter", "bar, psi, kPa, kg/cm², mmHg …"], "U2": ["Flow Converter", "m³/h, L/s, US gpm, CFM …"], "U3": ["Power Converter", "kW, HP, kcal/h, TR …"], "U4": ["Energy Converter", "kWh, MJ, kcal, BTU …"], "U5": ["Length Converter", "mm, inch, ft, m …"], "U6": ["Mass Converter", "kg, tonne, lb …"], "U7": ["Temperature Converter", "°C, °F, K"]};
  const GROUPS = { "Beams": "Structures", "Structural": "Structures", "Project": "Project & Finance", "Unit Converter": "Unit Converters", "Chemical Compatibility": "Materials & Insulation", "Insulation": "Materials & Insulation" };
  D.index.forEach(x => { const n = NAMES[x.code]; if (n) { x.title = n[0]; x.sub = n[1]; } x.g = GROUPS[x.g] || x.g; });
  const CIC = {"pump": "<circle cx=\"11\" cy=\"13\" r=\"6.5\"/><circle cx=\"11\" cy=\"13\" r=\"2\"/><path d=\"M11 6.5h9v4.5\"/>", "pipe": "<path d=\"M3 9h9a4 4 0 0 1 4 4v8\"/><path d=\"M3 4h9a9 9 0 0 1 9 9v8\"/>", "gauge": "<path d=\"M4 17a8 8 0 1 1 16 0\"/><path d=\"M12 17l4-5\"/><circle cx=\"12\" cy=\"17\" r=\"1.3\"/>", "speed": "<path d=\"M3 17a9 9 0 0 1 18 0\"/><path d=\"M7 17a5 5 0 0 1 10 0\"/><path d=\"M12 17l-3-6\"/>", "rise": "<path d=\"M4 20l6-6 4 4 6-8\"/><path d=\"M15 10h5v5\"/>", "valve": "<path d=\"M3 8v8l9-4zM21 8v8l-9-4z\"/><path d=\"M12 12V5M9 5h6\"/>", "shield": "<path d=\"M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z\"/><path d=\"M9 12l2 2 4-4\"/>", "vessel": "<rect x=\"7\" y=\"3\" width=\"10\" height=\"18\" rx=\"5\"/><path d=\"M7 9.5h10M7 14.5h10\"/>", "tank": "<path d=\"M5 7c0-2 14-2 14 0v12c0 2-14 2-14 0z\"/><path d=\"M5 7c0 2 14 2 14 0M5 13c0 2 14 2 14 0\"/>", "htank": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"10\" rx=\"5\"/><path d=\"M3 13h18\"/>", "hx": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"10\" rx=\"2.5\"/><path d=\"M6.5 10.5h11M6.5 13.5h11\"/>", "flame": "<path d=\"M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z\"/>", "steam": "<path d=\"M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A4 4 0 1 1 17 18z\"/>", "therm": "<path d=\"M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z\"/><path d=\"M12 9v7\"/>", "layers": "<path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/>", "air": "<path d=\"M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7\"/>", "fan": "<circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 10c0-4 1-7 4-7 2 0 2 3-1 5M14 12c4 0 7 1 7 4 0 2-3 2-5-1M12 14c0 4-1 7-4 7-2 0-2-3 1-5M10 12c-4 0-7-1-7-4 0-2 3-2 5 1\"/>", "flask": "<path d=\"M9 3h6M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3\"/><path d=\"M7.5 15h9\"/>", "mix": "<path d=\"M4 4l8 8v9M20 4l-8 8\"/>", "drop": "<path d=\"M12 3s6 7 6 11.2A6 6 0 0 1 6 14.2C6 10 12 3 12 3z\"/>", "bolt": "<path d=\"M13 2.5L4.5 14H11l-1 7.5L19.5 10H13z\"/>", "shaft": "<path d=\"M2 12h20\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1.5\"/>", "bearing": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"12\" cy=\"5.5\" r=\"1\"/><circle cx=\"12\" cy=\"18.5\" r=\"1\"/><circle cx=\"5.5\" cy=\"12\" r=\"1\"/><circle cx=\"18.5\" cy=\"12\" r=\"1\"/>", "nut": "<path d=\"M9 3h6l2 3-2 3H9L7 6z\"/><path d=\"M10 9v12M14 9v12M10 13h4M10 17h4\"/>", "belt": "<circle cx=\"6\" cy=\"12\" r=\"3.5\"/><circle cx=\"18\" cy=\"12\" r=\"2\"/><path d=\"M6 8.5L18 10M6 15.5L18 14\"/>", "gear": "<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1\"/>", "hook": "<path d=\"M12 3v7\"/><path d=\"M12 10a4 4 0 1 1-4 4\"/><path d=\"M8 3h8\"/>", "beam": "<path d=\"M4 5h16M4 19h16M12 5v14\"/>", "pulse": "<path d=\"M3 12h4l3-7 4 14 3-7h4\"/>", "pie": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 3a9 9 0 0 1 9 9h-9z\"/>", "curve": "<path d=\"M3 20h18M3 20V4\"/><path d=\"M6 17c4 0 5-10 9-10 2 0 3 2 5 2\"/>", "wave": "<path d=\"M2 12c2 0 2-6 4-6s2 12 4 12 2-12 4-12 2 12 4 12 2-6 4-6\"/>", "box": "<path d=\"M3 7l9-4 9 4v10l-9 4-9-4z\"/><path d=\"M3 7l9 4 9-4M12 11v10\"/>", "swap": "<path d=\"M7 4L3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8\"/>", "wrench": "<path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z\"/>", "bars": "<path d=\"M4 20V11M10 20V5M16 20v-6M21 20H3\"/>", "alert": "<path d=\"M12 3.5l9 16H3z\"/><path d=\"M12 10v4M12 17v.01\"/>", "snow": "<path d=\"M12 2v20M3.5 7l17 10M20.5 7l-17 10\"/>", "cap": "<path d=\"M3 12h7M14 12h7M10 6v12M14 6v12\"/>", "coin": "<rect x=\"3\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/>", "trend": "<path d=\"M3 17l6-6 4 4 8-8\"/><path d=\"M3 21h18\"/>", "calc": "<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8M8 11h1M12 11h1M15.5 11h.5M8 15h1M12 15h1M15.5 15h.5\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "list": "<path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"5\" cy=\"6\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"18\" r=\"1\"/>", "scale": "<path d=\"M12 4v16M6 20h12M5 8h14\"/><path d=\"M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z\"/>", "roof": "<path d=\"M3 12l9-7 9 7\"/><path d=\"M5 11v8h14v-8\"/><path d=\"M8 15h8\"/>", "ruler": "<path d=\"M3 17L17 3l4 4L7 21z\"/><path d=\"M7 13l2 2M10 10l2 2M13 7l2 2\"/>", "tower": "<path d=\"M7 21l2-14h6l2 14\"/><path d=\"M8 13h8M9 3c0 2 6 2 6 0\"/>"};
  CIC.link = '<path d="M10 14a4 4 0 0 1 0-5.7l3-3a4 4 0 0 1 5.7 5.7l-1.5 1.5"/><path d="M14 10a4 4 0 0 1 0 5.7l-3 3a4 4 0 0 1-5.7-5.7l1.5-1.5"/>';
  CIC.rod = '<path d="M5 19L19 5"/><path d="M15 5h4v4"/><circle cx="6" cy="18" r="2"/>';
  CIC.bevel = '<path d="M3 20h7l3-6V4"/><path d="M21 20h-7l-3-6"/><path d="M13 4v10"/>';
  CIC.column = '<path d="M7 3h10M7 21h10M12 3v18"/><path d="M9 3v18M15 3v18" opacity=".45"/>';
  CIC.shed = '<path d="M2 11l10-6 10 6"/><path d="M4 10v10M20 10v10M4 20h16"/><path d="M8 20v-5h8v5"/>';
  CIC.truss = '<path d="M2 18h20L12 6z"/><path d="M7 18l2.5-6M17 18l-2.5-6M12 6v12M7 18l5-12M17 18l-5-12" opacity=".7"/>';
  const CODEIC = {"SA1":"pipe","SA2":"rise","SA3":"pump","SA4":"beam","SA5":"layers","SA6":"shaft","W7":"wave","W8":"shield","W9":"gear","H7":"flame","H8":"drop","SM1":"steam","SM2":"flame","SM3":"drop","PR10":"valve","M9":"shield","ST3":"column","ST4":"shed","ST5":"truss","H6":"hx","MT1":"drop","W1":"link","W2":"rod","W3":"flame","W4":"bevel","W5":"scale","W6":"pipe","P1": "pump", "P2": "gauge", "P3": "speed", "P4": "rise", "P5": "pump", "PM": "pump", "PI1": "pipe", "PI2": "curve", "PI3": "ruler", "PI4": "therm", "PI5": "gauge", "V1": "vessel", "V2": "tank", "V3": "htank", "V4": "tank", "H1": "therm", "H2": "hx", "H3": "steam", "H4": "clock", "H5": "layers", "PR1": "valve", "PR2": "valve", "PR3": "shield", "PR4": "shield", "PR5": "air", "PR6": "swap", "PR7": "fan", "PR8": "mix", "PR9": "drop", "M1": "bolt", "M2": "shaft", "M3": "bearing", "M4": "nut", "M5": "belt", "M6": "gear", "M7": "hook", "M8": "beam", "R1": "pulse", "R2": "pie", "R3": "curve", "R4": "wave", "R5": "box", "R6": "wrench", "R7": "drop", "R8": "bars", "R9": "alert", "E1": "air", "E2": "steam", "E3": "bolt", "E4": "speed", "E5": "flame", "E6": "tower", "E7": "snow", "E8": "fan", "E9": "cap", "J1": "coin", "J2": "trend", "J3": "calc", "J4": "clock", "ST1": "beam", "ST2": "list", "CC1": "flask", "IN1": "layers", "IN2": "list", "U1": "gauge", "U2": "swap", "U3": "bolt", "U4": "flame", "U5": "ruler", "U6": "scale", "U7": "therm", "UT1": "tower", "UT2": "flame", "UT3": "air", "UT4": "fan", "S1": "coin", "S2": "list", "S3": "scale", "S4": "roof", "S5": "hook", "S6": "flask"};
  const calcIcon = (x, w) => svg(CIC[CODEIC[x.code]] || ICON[x.g] || ICON.Process, w || "1.7");
  const meta = {}; D.index.forEach(x => meta[x.s] = x);
  const groups = []; const gmap = {};
  D.index.forEach(x => { if (!gmap[x.g]) { gmap[x.g] = []; groups.push(x.g); } gmap[x.g].push(x); });
  const slug = n => n.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const bySlug = {}; Object.keys(D.pages).forEach(n => bySlug[slug(n)] = n);
  const gBySlug = {}; groups.forEach(g => gBySlug["g-" + slug(g)] = g);

  const statusOf = v => { const s = typeof v === "string" ? v.trim() : ""; return s.startsWith("✔") ? "ok" : s.startsWith("⚠") ? "warn" : s.startsWith("✖") ? "bad" : ""; };
  const strip = s => String(s).replace(/^[✔⚠✖]️?\s*/, "");
  const show = (v, nf) => {
    if (XL.isErr(v)) return v.code; if (v === null || v === undefined || v === "") return "–"; if (typeof v === "boolean") return v ? "Yes" : "No";
    if (typeof v === "number" && (!nf || nf === "General") && !Number.isInteger(v)) { const a = Math.abs(v); const d = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 3 : 5; return v.toLocaleString("en-US", { maximumFractionDigits: d }); }
    return XL.fmtNum(v, nf);
  };
  const parseInput = s => { const t = String(s).trim(); if (t === "") return null; const c = t.replace(/,/g, ""); return /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(c) ? parseFloat(c) : t; };
  const defaultOf = (sh, a) => (D.sheets[sh] && D.sheets[sh][a]) || null;
  const isOver = (sh, a) => (sh + "!" + a) in saved;
  const setVal = (sh, a, v) => { saved[sh + "!" + a] = v; book.setInput(sh, a, v); persist(); };
  const clearVal = (sh, a) => { delete saved[sh + "!" + a]; book.setInput(sh, a, undefined); persist(); };
  const unit = u => (u && u !== "–" && u !== "-" && u !== "×") ? u : (u === "×" ? "×" : "");
  const ACR = new Set(["SIF", "SL", "SE", "SA", "MSS", "WRC", "UG", "DE", "FR", "MR", "AWS", "GMAW", "SAW", "WPS", "DCEN", "DCEP", "HRC", "AC", "DC", "IMCA", "HTS", "HITEC", "NEMA", "IP", "NPSH", "IEC", "API", "ASME", "PSV", "OEE", "MTBF", "MTTR", "EOQ", "VFD", "TDH", "ISO", "BOM", "RPN", "FLC", "HP", "MAWP", "LMTD", "COP", "TR", "PF", "NPV", "IRR", "CPI", "SPI", "EAC", "ETC", "VAC", "TCPI", "CS", "SS", "PP", "PVC", "HDPE", "FRP", "PTFE", "ISMB", "ISMC", "ISA", "NPS", "DN", "ID", "OD", "RT", "CA", "BEP", "PWHT", "TIG", "GTAW", "SMAW", "MIG", "FCAW", "MS", "SS", "CE", "MOC", "MTO", "PSV"]);
  const sentence = l => { if (!l) return l; const w = l.match(/^[A-Z][A-Z\-]+\b/); if (!w || ACR.has(w[0])) return l; let first = true; return l.replace(/\b[A-Z][A-Z\-]{1,}\b/g, m => { if (ACR.has(m)) { first = false; return m; } const r = first ? m.charAt(0) + m.slice(1).toLowerCase() : m.toLowerCase(); first = false; return r; }); };
  function rangeValues(sh, f) {
    try { const r = book.evalFormula(sh, f); if (r instanceof XL.Range) { const out = []; for (let i = r.r1; i <= r.r2; i++) for (let j = r.c1; j <= r.c2; j++) { const v = book.cell(r.sh, i, j); if (v !== null && v !== "" && !XL.isErr(v)) out.push(v); } return out; } } catch (e) { /* bad list */ }
    return [];
  }

  // ------------------------------------------------------------ reactive bits
  let ups = [];
  const refresh = () => ups.forEach(u => u());
  const bind = (sh, a, fn) => { const f = () => fn(book.get(sh, a)); f(); ups.push(f); };
  function inputEl(sh, b) {
    const a = b.a, dv = b.dv, def = defaultOf(sh, a), auto = def && def.f, cur = () => book.get(sh, a);
    let el;
    if (dv && (dv[0] === "list" || dv[0] === "formula")) {
      el = h("select", { class: "inp", "aria-label": b.l || a });
      const fill = () => {
        const opts = dv[0] === "list" ? dv[1] : rangeValues(sh, dv[1]), v = cur(), sv = v === null ? "" : String(v), key = opts.join("\u0001");
        if (el._k !== key) { el.innerHTML = ""; el.append(h("option", { value: "" }, "Select…")); opts.forEach(o => el.append(h("option", { value: String(o) }, String(o)))); el._k = key; }
        if (sv && !opts.map(String).includes(sv)) el.append(h("option", { value: sv }, sv));
        el.value = sv;
      };
      fill(); ups.push(fill);
      el.addEventListener("change", () => { setVal(sh, a, parseInput(el.value)); refresh(); });
    } else {
      const numeric = !b.txt && ((dv && dv[0] === "num") || (def && typeof def.v === "number") || !def || auto);
      el = h("input", { class: "inp", type: "text", inputmode: numeric ? "decimal" : "text", enterkeyhint: "next", autocomplete: "off", spellcheck: "false", "aria-label": b.l || a, placeholder: numeric ? "auto" : "" });
      const fill = () => { if (document.activeElement === el) return; const v = cur(); el.value = v === null || v === undefined ? "" : typeof v === "number" ? String(parseFloat(v.toPrecision(10))) : XL.isErr(v) ? v.code : String(v); el.classList.toggle("auto", !!auto && !isOver(sh, a)); };
      fill(); ups.push(fill);
      el.addEventListener("input", () => { setVal(sh, a, parseInput(el.value)); el.classList.remove("auto"); refresh(); });
      el.addEventListener("blur", fill);
      el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const all = [...view.querySelectorAll(".inp")]; const n = all[all.indexOf(el) + 1]; n ? n.focus() : el.blur(); } });
    }
    return el;
  }
  const isText = b => b.dv && (b.dv[0] === "list" || b.dv[0] === "formula");

  // ------------------------------------------------------------ chrome / routing
  let curSheet = null, curGroup = null;
  function chrome(title, sub, opts) {
    document.querySelector(".top").hidden = !!opts.noBar;
    titleEl.textContent = title; subEl.textContent = sub || "";
    back.hidden = !opts.back; resetB.hidden = !opts.reset; hintB.hidden = !opts.hints;
    hintB.classList.toggle("on", hints);
    dock.querySelectorAll(".dk").forEach(d => d.classList.toggle("on", d.dataset.g === (opts.group || "Home")));
    const act = dock.querySelector(".dk.on"); if (act) act.scrollIntoView({ inline: "center", block: "nearest" });
  }
  function buildDock() {
    dock.innerHTML = "";
    const mk = (g, label, href) => { const b = h("button", { class: "dk", "data-g": g, onclick: () => { location.hash = href; } }, h("span", { class: "dk-i" }, svg(ICON[g] || ICON.Process)), label); dock.append(b); };
    mk("Home", "Home", "#home");
    groups.forEach(g => mk(g, SHORT[g] || g, "#g-" + slug(g)));
    mk("About", "About", "#about");
  }
  back.addEventListener("click", () => { if (curSheet && meta[curSheet]) location.hash = "#g-" + slug(meta[curSheet].g); else history.length > 1 ? history.back() : (location.hash = "#home"); });
  resetB.addEventListener("click", () => { if (!curSheet) return; for (const k of Object.keys(saved)) if (k.startsWith(curSheet + "!")) clearVal(curSheet, k.slice(k.lastIndexOf("!") + 1)); route(); });
  hintB.addEventListener("click", () => { hints = !hints; store(HKEY, hints ? "1" : "0"); hintB.classList.toggle("on", hints); view.querySelectorAll(".f-h").forEach(e => e.hidden = !hints); });
  const go = s => { location.hash = "#" + slug(s); };

  // ------------------------------------------------------------ status lists (home / group)
  function statusList(items, tiles) {
    const lst = h("div", { class: tiles ? "lst tiles" : "lst" }), rows = [];
    let lastG = null;
    items.forEach(x => {
      if (tiles && x.g !== lastG) { lastG = x.g; const lab = h("div", { class: "tl-g" }, svg(ICON[x.g] || ICON.Process), x.g); lab._g = x.g; lst.append(lab); }
      const st = h("span"), s = h("div", { class: "li-s" }, h("i", { class: "dot" }), st);
      const b = h("button", { class: "li", onclick: () => go(x.s) }, h("span", { class: "li-c" }, calcIcon(x)), h("span", { class: "li-t" }, x.title), svg(CHEV), s);
      b._t = (x.code + " " + x.title + " " + (x.sub || "") + " " + x.desc + " " + x.g).toLowerCase();
      rows.push({ b, s, st, x }); lst.append(b);
    });
    return { lst, rows };
  }
  function groupList(items) {
    const lst = h("div", { class: "glist" }), rows = [];
    items.forEach((x, i) => {
      const st = h("span"), s = h("div", { class: "li-s" }, h("i", { class: "dot" }), st);
      const b = h("button", { class: "gi", style: "--d:" + (i * 28) + "ms", onclick: () => go(x.s) },
        h("span", { class: "gi-c" }, calcIcon(x, "1.6")),
        h("span", { class: "gi-b" }, h("span", { class: "gi-t" }, x.title), h("span", { class: "gi-d" }, x.sub || x.desc), s),
        h("span", { class: "gi-go" }, svg(CHEV, "2")));
      if (x.d) rows.push({ b, s, st, x }); else s.hidden = true; lst.append(b);
    });
    return { lst, rows };
  }
  function fillStatuses(rows) {
    let i = 0;
    const step = () => { const t0 = performance.now(); while (i < rows.length && performance.now() - t0 < 24) { const r = rows[i++]; if (!r.x.d) { r.st.textContent = r.x.desc; continue; } let v; try { v = book.evalFormula("HOME", r.x.d); if (v instanceof XL.Range) v = book.deref(v); } catch (e) { v = ""; } r.st.textContent = strip(show(v, r.x.nf)) + (typeof v === "number" && unit(r.x.u) ? " " + r.x.u : ""); r.s.className = "li-s " + statusOf(v); r.b.classList.remove("ok", "warn", "bad"); if (statusOf(v)) r.b.classList.add(statusOf(v)); } if (i < rows.length) setTimeout(step, 0); };
    setTimeout(step, 16);
  }

  function renderHome() {
    ups = []; curSheet = null;
    chrome("EngCalc", "", { group: "Home", hints: false, noBar: true });
    view.innerHTML = "";
    const mark = svg('<rect x="1" y="1" width="22" height="22" rx="6" fill="#18232F" stroke="#5B4A2C" stroke-width=".8"/><circle cx="12" cy="12" r="5.2" stroke="#D8B26E" stroke-width="1.6"/><circle cx="12" cy="12" r="1.6" fill="#D8B26E" stroke="none"/><path d="M12 3.6v2.6M12 17.8v2.6M3.6 12h2.6M17.8 12h2.6" stroke="#F3EFE7" stroke-width="1.6"/>');
    view.append(h("section", { class: "cock fade" },
      h("div", { class: "ck-top" }, mark, h("div", null, h("div", { class: "ck-name" }, h("b", null, "EngCalc")), h("i", { class: "credit", role: "link", tabindex: "0", onclick: () => { location.hash = "#about"; } }, "Design & Developed by Md. Ariful Islam")))));
    const q = h("input", { type: "search", placeholder: "Search pump, pipe, H2SO4, tank…", "aria-label": "Search" });
    view.append(h("div", { class: "search" }, svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'), q));
    const modH = h("div", { class: "sec-h" }, "Modules", h("i"));
    const mods = h("div", { class: "mods" });
    groups.forEach(g => { const nw = gmap[g].some(x => x.new); mods.append(h("button", { class: "mod" + (nw ? " new" : ""), onclick: () => { location.hash = "#g-" + slug(g); } }, nw ? h("span", { class: "nw" }, "NEW") : null, svg(ICON[g] || ICON.Process), SHORT[g] || g, h("small", null, gmap[g].length))); });
    view.append(modH, mods);
    const all = h("div"); const { lst, rows } = statusList(D.index, true);
    let open = false;
    const toggle = h("button", { class: "gh gh-btn", type: "button", "aria-expanded": "false" }, svg(ICON.Home), "All calculators", h("small", null, D.index.length), h("span", { class: "gh-arrow" }, svg('<path d="M6 9l6 6 6-6"/>')));
    const setOpen = o => { open = o; lst.hidden = !o; toggle.setAttribute("aria-expanded", String(o)); toggle.classList.toggle("open", o); };
    toggle.addEventListener("click", () => setOpen(!open));
    all.append(toggle, lst); setOpen(false);
    view.append(all);
    view.append(h("button", { class: "refl", type: "button", onclick: () => { location.hash = "#reference-data"; } }, svg(ICON.Data), h("span", null, "Reference data"), svg(CHEV)));
    const none = h("p", { class: "foot", hidden: true }, "No calculator matches. Try a shorter word, like “pump” or “tank”.");
    view.append(none, h("p", { class: "foot" }, "For preliminary design, screening and maintenance decisions. Check pressure equipment, lifting gear and relief systems against the current code with a qualified engineer."));
    q.addEventListener("input", () => { const t = q.value.trim().toLowerCase(); let any = false; rows.forEach(r => { r.b.hidden = !!t && !r.b._t.includes(t); any = any || !r.b.hidden; }); lst.querySelectorAll(".tl-g").forEach(l => { l.hidden = !rows.some(r => r.x.g === l._g && !r.b.hidden); }); mods.hidden = !!t; modH.hidden = !!t; none.hidden = any; if (t) { lst.hidden = false; toggle.hidden = true; } else { toggle.hidden = false; setOpen(open); } });
    fillStatuses(rows);
  }
  const GDESC = { "Pumps": "Power, head, NPSH and complete pump & motor selection", "Piping": "Line sizing, pressure drop, wall thickness and testing", "Vessels & Tanks": "Pressure vessels, storage tanks and tank volumes", "Heat Transfer": "Heat balance, heat exchanger design, molten salt & caustic concentrator, steam and insulation loss", "Stress Analysis": "Pipe sustained & thermal stress (B31.3), nozzle loads, beam, plate and shaft fatigue stress", "Steam": "Saturated & superheated steam tables and steam trap selection", "Process": "Valve selection, control valves, relief valves, compressors and mixing", "Machine Design": "Motors, IP rating, shafts, bearings, bolts, drives and lifting", "Maintenance": "Reliability, OEE, vibration, spares and FMEA", "Energy & Utilities": "Leaks, motors, VFDs, boilers, chillers and power factor", "Project & Finance": "NPV, earned value, estimates and schedules", "Structures": "Column & beam capacity, shed frame design, roof truss design, beam selection and steel weight", "Materials & Insulation": "Material selection (MOC), chemical compatibility, insulation design and BOM", "Unit Converters": "Quick engineering unit conversions", "Utilities Plus": "Cooling tower, boiler & fuel, compressed air and ventilation selection", "Welding": "Electrodes & bi-metal joints, preheat & PWHT, pipe bevel, consumables, underwater welding, hardfacing and process selection", "Site & Project": "Project cost, MTO, steel weight, roofing and rigging" };
  function renderGroup(g) {
    ups = []; curSheet = null;
    chrome(g, "", { group: g, back: true });
    view.innerHTML = "";
    view.append(h("section", { class: "gp fade" }, h("span", { class: "gp-i" }, svg(ICON[g] || ICON.Process, "1.6")), h("div", null, gmap[g].some(x => x.new) ? h("span", { class: "nw in" }, "NEW") : null, h("span", { class: "gp-d" }, GDESC[g] || ""))));
    const { lst, rows } = groupList(gmap[g]);
    view.append(lst);
    fillStatuses(rows);
  }

  // ------------------------------------------------------------ calculator
  const HERO = { "PM Pump & Motor Selection": "Selected standard motor (IEC)", "PR8 Stream Mixing": "Mixed temperature" };
  const VERDICT = { "PM Pump & Motor Selection": "OVERALL STATUS" };
  const findA = (page, re) => { const b = page.blocks.find(x => x.l && re.test(x.l)); return b ? b.a : null; };
  const GAUGES = {
    "PI1 Pipe Size by Fluid": p => ({ title: "Flow velocity range", v: findA(p, /^Actual velocity/), lo: findA(p, /^Minimum velocity/), hi: findA(p, /^Maximum velocity used/), u: "m/s", kind: "band" }),
    "P2 NPSH Cavitation": p => ({ title: "NPSH margin", v: findA(p, /^NPSH available/), req: findA(p, /^NPSH required/), u: "m", kind: "npsh" }),
    "R4 Vibration ISO 10816": p => ({ title: "Vibration zone", v: findA(p, /^Measured velocity/), z: [findA(p, /A\/B/), findA(p, /B\/C/), findA(p, /C\/D/)], u: "mm/s", kind: "zones" }),
    "ST1 Beam Selection": p => ({ title: "Bending utilisation", v: findA(p, /^Bending utilisation/), kind: "util" }),
    "M8 Lifting Beam": p => ({ title: "Bending utilisation", v: findA(p, /^Bending utilisation/), kind: "util" }),
    "R2 OEE": p => ({ title: "OEE vs world class", v: findA(p, /^OEE$/), kind: "oee" }),
    "M7 Sling Tension": p => ({ title: "Sling leg utilisation", v: findA(p, /^Leg utilisation/), kind: "util" })
  };
  function gauge(sh, cfg) {
    const head = h("div", { class: "g-h" }, h("span", null, cfg.title), h("b"));
    const bar = h("div", { class: "g-bar" }), mk = h("i", { class: "g-m" }), scale = h("div", { class: "g-s" });
    const box = h("div", { class: "gauge" }, head, bar, scale);
    const fmt = x => (Math.round(x * 100) / 100).toString();
    ups.push(() => {
      const num = a => { const v = a ? book.get(sh, a) : null; return typeof v === "number" ? v : null; };
      const v = num(cfg.v); if (v === null) { box.hidden = true; return; } box.hidden = false;
      let zones, max, lab, cls, ticks;
      if (cfg.kind === "band") { const lo = num(cfg.lo) || 0, hi = num(cfg.hi) || 1; max = Math.max(hi * 1.5, v * 1.1); zones = lo > 0 ? [[lo, "warn"], [hi, "ok"], [max, "bad"]] : [[hi, "ok"], [max, "bad"]]; cls = v > hi ? "bad" : v < lo ? "warn" : "ok"; lab = cls === "ok" ? "Within range" : cls === "bad" ? "Too fast" : "Too slow"; ticks = ["0", lo > 0 ? "min " + fmt(lo) : "", "max " + fmt(hi), fmt(max) + " " + cfg.u]; }
      else if (cfg.kind === "npsh") { const r = num(cfg.req) || 1, need = Math.max(1.3 * r, r + 1); max = Math.max(need * 1.6, v * 1.1); zones = [[r, "bad"], [need, "warn"], [max, "ok"]]; cls = v >= need ? "ok" : v > r ? "warn" : "bad"; lab = cls === "ok" ? "Safe" : cls === "warn" ? "Marginal" : "Cavitation"; ticks = ["0", "NPSHr " + fmt(r), "safe " + fmt(need), fmt(max) + " m"]; }
      else if (cfg.kind === "zones") { const z = cfg.z.map(num); max = Math.max(z[2] * 1.4, v * 1.1); zones = [[z[0], "ok"], [z[1], "ok"], [z[2], "warn"], [max, "bad"]]; cls = v <= z[1] ? "ok" : v <= z[2] ? "warn" : "bad"; lab = "Zone " + (v <= z[0] ? "A" : v <= z[1] ? "B" : v <= z[2] ? "C" : "D"); ticks = ["0", "B " + fmt(z[0]), "C " + fmt(z[1]), "D " + fmt(z[2])]; }
      else if (cfg.kind === "util") { max = Math.max(1.5, v * 1.1); zones = [[0.8, "ok"], [1, "warn"], [max, "bad"]]; cls = v <= 0.8 ? "ok" : v <= 1 ? "warn" : "bad"; lab = Math.round(v * 100) + "% used"; ticks = ["0%", "80%", "100%", Math.round(max * 100) + "%"]; }
      else if (cfg.kind === "oee") { max = 1; zones = [[0.6, "bad"], [0.85, "warn"], [1, "ok"]]; cls = v >= 0.85 ? "ok" : v >= 0.6 ? "warn" : "bad"; lab = Math.round(v * 100) + "%"; ticks = ["0%", "60%", "85% world class", "100%"]; }
      bar.innerHTML = ""; let prev = 0;
      zones.forEach(([to, c]) => { const w = Math.max(0, Math.min(to, max) - prev) / max * 100; if (w > 0) bar.append(h("span", { class: "g-z " + c, style: "width:" + w + "%" })); prev = Math.min(to, max); });
      mk.style.left = Math.max(0, Math.min(100, v / max * 100)) + "%"; bar.append(mk);
      const b = head.querySelector("b"); b.textContent = lab; b.className = cls;
      scale.innerHTML = ""; ticks.filter(Boolean).forEach(t => scale.append(h("span", null, t)));
    });
    return box;
  }
  function renderCalc(sheet, page) {
    ups = []; curSheet = sheet;
    const m = meta[sheet] || { code: "", title: sheet, g: "" };
    chrome(m.title, m.g, { group: m.g, back: true, reset: true, hints: true });
    view.innerHTML = "";
    // classify blocks
    const ins = [], calc = [], res = [], notes = [];
    let inRes = false;
    for (const b of page.blocks) {
      if (b.t === "sec") { inRes = /RESULT/i.test(b.x); continue; }
      if (b.t === "in") ins.push(b);
      else if (b.t === "note") notes.push(b.x);
      else if (b.res || b.main || b.wide || inRes) res.push(b);
      else if (!/^Internal$/i.test(b.n || "")) calc.push(b);
    }
    const isNum = b => b.nf !== "@" && !b.wide;
    const heroB = res.find(b => HERO[sheet] && b.l === HERO[sheet]) || res.find(b => b.main) || res.find(b => isNum(b) && (b.res || b.main)) || res.find(b => b.res && !b.wide && !/DECISION|STATUS/i.test(b.l));
    const numRes = res.filter(b => b !== heroB && isNum(b) && b.res);
    const sideB = numRes[0];
    const textRes = res.filter(b => b !== heroB && !numRes.includes(b));
    const verdictB = textRes.find(b => VERDICT[sheet] && b.l === VERDICT[sheet]) || textRes.find(b => /^DECISION|^PRACTICAL SHELL|STATUS/i.test(b.l)) || textRes.find(b => b.wide);
    // hero card
    const hero = h("section", { class: "card fade" });
    const groupName = m.g;
    hero.append(h("div", { class: "hero-top" }, h("span", { class: "pill" }, heroB ? sentence(heroB.l).toUpperCase().slice(0, 34) : "RESULT"), h("span", { class: "pill g" }, svg(ICON[groupName] || ICON.Process, "2"), SHORT[groupName] || groupName)));
    if (heroB) {
      const bv = h("span", { class: "big" }), bu = h("span", { class: "big-u" }, unit(heroB.u));
      const left = h("div", null, h("div", null, bv, bu), heroB.n && !/^Internal$/.test(heroB.n) ? h("div", { class: "big-l" }, heroB.n) : null);
      bind(sheet, heroB.a, v => { bv.textContent = show(v, heroB.nf); });
      const row = h("div", { class: "hero-main" }, left);
      if (sideB) { const sv = h("div", { class: "side-v" }); row.append(h("div", { class: "side" }, h("div", { class: "side-l" }, sentence(sideB.l)), sv, h("div", { class: "side-u" }, unit(sideB.u)))); bind(sheet, sideB.a, v => { sv.textContent = show(v, sideB.nf); }); }
      hero.append(row);
    }
    if (verdictB) {
      const vt = h("div", { class: "vt" }), ic = h("span"), vb = h("div", { class: "verdict" }, ic, vt);
      bind(sheet, verdictB.a, v => { const sc = statusOf(v); vb.className = "verdict " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); vt.textContent = strip(show(v, verdictB.nf)); });
      hero.append(vb);
    }
    if (GAUGES[sheet]) hero.append(gauge(sheet, GAUGES[sheet](page)));
    const stats = numRes.slice(sideB ? 1 : 0);
    if (stats.length) {
      const st = h("div", { class: "stats" });
      stats.forEach(b => { const v = h("div", { class: "st-v" }); st.append(h("div", null, h("div", { class: "st-l" }, sentence(b.l)), v)); bind(sheet, b.a, x => { v.textContent = show(x, b.nf); const u = unit(b.u); if (u && typeof x === "number") v.append(h("small", null, u)); }); });
      hero.append(st);
    }
    view.append(hero);
    // related calculators
    const i = order.indexOf(sheet), prev = order[i - 1], next = order[i + 1];
    const rel = h("div", { class: "rel" });
    if (prev && meta[prev]) rel.append(h("button", { class: "rc", onclick: () => go(prev) }, "‹ ", h("span", { class: "rc-i" }, calcIcon(meta[prev])), meta[prev].title.split(/[–,(]/)[0].trim()));
    (gmap[m.g] || []).filter(x => x.s !== sheet && x.s !== prev && x.s !== next).forEach(x => rel.append(h("button", { class: "rc", onclick: () => go(x.s) }, h("span", { class: "rc-i" }, calcIcon(x)), x.title.split(/[–,(]/)[0].trim())));
    if (next && meta[next]) rel.append(h("button", { class: "rc", onclick: () => go(next) }, h("span", { class: "rc-i" }, calcIcon(meta[next])), meta[next].title.split(/[–,(]/)[0].trim(), " ›"));
    view.append(rel);
    // tabs
    const checks = textRes.filter(b => b !== verdictB);
    const tabs = [["Inputs", ins.length], ["Checks", checks.length], ["Calculation", calc.length], ["Table", page.table && page.table.rows.length ? 1 : 0], ["Notes", 1]].filter(t => t[1]);
    const bar = h("div", { class: "tabs", role: "tablist" }), panes = {};
    const pane = h("div");
    const showTab = name => { bar.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.t === name)); for (const k in panes) panes[k].hidden = k !== name; };
    tabs.forEach(([name, n]) => bar.append(h("button", { class: "tab", "data-t": name, role: "tab", onclick: () => showTab(name) }, name, name === "Calculation" || name === "Checks" ? h("small", null, n) : null)));
    view.append(bar, pane);
    // inputs pane
    if (ins.length) {
      const c = h("section", { class: "card" }, h("div", { class: "grp-t" }, "Inputs", h("span", null, "edit")));
      ins.forEach(b => {
        const def = defaultOf(sheet, b.a), stack = isText(b);
        const u = unit(b.u);
        c.append(h("label", { class: "f" + (stack ? " stack" : "") }, h("span", { class: "f-l" }, b.l, def && def.f ? h("em", null, "linked") : null), h("span", { class: "box" }, inputEl(sheet, b), u ? h("span", { class: "u" }, u) : null), b.n && !/^(select from list|dropdown)$/i.test(b.n) ? h("span", { class: "f-h", hidden: !hints }, b.n) : null));
      });
      panes.Inputs = c; pane.append(c);
    }
    if (checks.length) {
      const c = h("section", { class: "card" });
      checks.forEach(b => { const t = h("div", { class: "chk-t" }), ic = h("span"), row = h("div", { class: "chk" }, ic, h("div", { class: "chk-l" }, sentence(b.l)), t); bind(sheet, b.a, v => { const sc = statusOf(v); row.className = "chk " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); t.textContent = typeof v === "number" ? show(v, b.nf) + (unit(b.u) ? " " + b.u : "") : strip(show(v, b.nf)); }); c.append(row); });
      panes.Checks = c; pane.append(c);
    }
    if (calc.length) {
      const c = h("section", { class: "card" });
      calc.forEach(b => {
        if (b.nf === "@") { const t = h("div", { class: "chk-t" }), ic = h("span"), row = h("div", { class: "chk" }, ic, h("div", { class: "chk-l" }, sentence(b.l)), t); bind(sheet, b.a, v => { const sc = statusOf(v); row.className = "chk " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); t.textContent = strip(show(v)); }); c.append(row); return; }
        const rv = h("span", { class: "r-v" });
        c.append(h("div", { class: "r" }, h("span", { class: "r-l" }, sentence(b.l)), rv));
        bind(sheet, b.a, v => { rv.textContent = show(v, b.nf); const u = unit(b.u); if (u && typeof v === "number") rv.append(h("small", null, u)); });
      });
      panes.Calculation = c; pane.append(c);
    }
    if (page.table && page.table.rows.length) {
      const t = page.table, tb = h("tbody");
      const tbl = h("table", { class: "tbl" }, h("thead", null, h("tr", null, t.head.map(x => h("th", null, x)))), tb);
      t.rows.forEach(r => { const tr = h("tr"), tds = r.map(c => { const td = h("td"); bind(sheet, c.a, v => { td.textContent = show(v, c.nf); }); return td; }); tds.forEach(td => tr.append(td)); ups.push(() => { tr.className = /SELECTED/.test(tr.textContent) ? "sel" : ""; tr.hidden = r.length > 3 && tds.slice(1).every(td => ["–", "", "0"].includes(td.textContent)); }); tb.append(tr); });
      const c = h("section", { class: "card" }, h("div", { class: "grp-t" }, (t.title || "Table").replace(/\s*\(auto\)/i, "")), h("div", { class: "scroll" }, tbl), (t.notes || []).map(n => h("p", { class: "note" }, n)));
      panes.Table = c; pane.append(c);
    }
    const desc = (page.desc || "").replace(/^\[[A-Z0-9]+\]\s*/, "").replace(/Fill only the yellow cells \(blue text\)\.\s*/, "").replace(/^Enter the yellow cells\.\s*/, "");
    panes.Notes = h("section", { class: "card" }, h("p", { class: "note" }, desc), notes.map(n => h("p", { class: "note" }, n)));
    pane.append(panes.Notes);
    showTab(tabs[0][0]);
    refresh();
  }


  // ------------------------------------------------------------ drawings (truss / shed)
  function trussGeom(k, L, h, n, h0) {
    const p = L / n, pit = k === "P" || k === "H" || k === "F";
    if (k === "M") { h0 = h0 || Math.max(0.6, L / 15); const y = x => h0 + (h - h0) * x / L, top = [[0, h0, L, h]], bot = [[0, 0, L, 0]], web = [];
      for (let j = 0; j <= n; j++) web.push([j * p, 0, j * p, y(j * p)]); for (let j = 1; j <= n; j++) web.push([(j - 1) * p, y((j - 1) * p), j * p, 0]); return { top, bot, web, p }; }
    const y = x => pit ? h * (1 - Math.abs(2 * x / L - 1)) : h;
    const top = [], bot = [[0, 0, L, 0]], web = [];
    if (pit) { top.push([0, 0, L / 2, h], [L / 2, h, L, 0]); } else { top.push([0, h, L, h]); web.push([0, 0, 0, h], [L, 0, L, h]); }
    for (let j = 1; j <= n; j++) {
      const a = (j - 1) * p, b = j * p, left = j <= n / 2;
      if ((k === "P" || k === "H") && j < n) web.push([b, 0, b, y(b)]);
      if (k === "PF" && j < n) web.push([b, 0, b, h]);
      if (k === "P" || k === "PF") { if (left) { if (y(a) > 0.001) web.push([a, y(a), b, 0]); } else { if (y(b) > 0.001) web.push([a, 0, b, y(b)]); } }
      if (k === "H") { if (left) web.push([a, 0, b, y(b)]); else web.push([a, y(a), b, 0]); }
      if (k === "F") { if (j % 2) web.push([a, 0, b, y(b)]); else web.push([a, y(a), b, 0]); }
      if (k === "W") { web.push([a, 0, a + p / 2, h], [a + p / 2, h, b, 0]); }
    }
    return { top, bot, web, p };
  }
  function svgLines(list, sc, ox, oy, H, col, w) { return list.map(l => `<line x1="${(ox + l[0] * sc).toFixed(1)}" y1="${(oy + H - l[1] * sc).toFixed(1)}" x2="${(ox + l[2] * sc).toFixed(1)}" y2="${(oy + H - l[3] * sc).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`).join(""); }
  function drawTruss(k, L, h, n, labels) {
    if (!(L > 0 && h > 0 && n >= 2)) return "";
    const g = trussGeom(k, L, h, n), W = 340, sc = Math.min((W - 30) / L, 120 / h), H = h * sc, ox = (W - L * sc) / 2, oy = 14, Ht = H + 58;
    const sup = x => `<path d="M${x - 7} ${oy + H + 11} L${x} ${oy + H + 1} L${x + 7} ${oy + H + 11} Z" fill="none" stroke="#7E8691" stroke-width="1.2"/>`;
    const nodes = []; g.top.concat(g.bot, g.web).forEach(l => { nodes.push([l[0], l[1]], [l[2], l[3]]); });
    const txt = (x, y, t, a) => `<text x="${x}" y="${y}" fill="#9AA2AD" font-size="10.5" text-anchor="${a || "middle"}" font-family="IBM Plex Sans, sans-serif">${t}</text>`;
    return `<svg viewBox="0 0 ${W} ${Ht}" width="100%" role="img" aria-label="Truss drawing">` +
      svgLines(g.web, sc, ox, oy, H, "#B7B2A8", 1.6) + svgLines(g.bot, sc, ox, oy, H, "#8FB3D1", 3.2) + svgLines(g.top, sc, ox, oy, H, "#D8B26E", 3.4) +
      nodes.map(n_ => `<circle cx="${(ox + n_[0] * sc).toFixed(1)}" cy="${(oy + H - n_[1] * sc).toFixed(1)}" r="2.2" fill="#F3EFE7"/>`).join("") +
      sup(ox) + sup(ox + L * sc) +
      `<line x1="${ox}" y1="${oy + H + 24}" x2="${ox + L * sc}" y2="${oy + H + 24}" stroke="#5B6470" stroke-width="1"/>` + txt(W / 2, oy + H + 38, `length ${L} m · height ${h.toFixed(2)} m · ${n} panels @ ${(L / n).toFixed(2)} m`) + `</svg>` +
      `<div class="lg"><span><i style="background:#D8B26E"></i>Top chord${labels[0] ? ": " + labels[0] : ""}</span><span><i style="background:#8FB3D1"></i>Bottom chord${labels[1] ? ": " + labels[1] : ""}</span><span><i style="background:#B7B2A8"></i>Web${labels[2] ? ": " + labels[2] : ""}</span></div>`;
  }
  function drawShed(dec, Wd, len, H, rows, nc, rise, nbb, ngc, rf, tk) {
    if (!(Wd > 0 && H > 0 && rows >= 2 && nc >= 2)) return "";
    const sps = rows - 1, sp = Wd / sps, W = 340;
    const txt = (x, y, t) => `<text x="${x}" y="${y}" fill="#9AA2AD" font-size="10" text-anchor="middle" font-family="IBM Plex Sans, sans-serif">${t}</text>`;
    const ln_ = (a, b, c, d, col, w, da) => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${col}" stroke-width="${w}" ${da ? 'stroke-dasharray="3 3"' : ""} stroke-linecap="round"/>`;
    // cross-section (full width)
    const s1 = Math.min((W - 30) / Wd, 95 / (H + rise)), fx = (W - Wd * s1) / 2, base = 12 + (H + rise) * s1;
    const X = x => fx + x * s1, Y = y => base - y * s1;
    let out = "";
    const monoR = /^Mono/.test(rf || "");
    for (let r = 0; r < rows; r++) out += ln_(X(r * sp), Y(0), X(r * sp), Y(H + (monoR && r > 0 ? rise : 0)), "#8FB3D1", r === 0 || r === rows - 1 ? 3 : 2.4);
    for (let k = 0; k < sps; k++) {
      const x0 = k * sp;
      const mono = /^Mono/.test(rf || ""), flat = /^Flat/.test(rf || "");
      if (dec === "TRUSS") { const g = trussGeom(tk || "P", sp, rise, Math.max(4, 2 * Math.round(sp / 4))); out += svgLines(g.web, s1, X(x0), Y(H) - rise * s1, rise * s1, "#B7B2A8", 1) + svgLines(g.bot.concat(g.top), s1, X(x0), Y(H) - rise * s1, rise * s1, "#D8B26E", 2.2); }
      else if (mono) out += ln_(X(x0), Y(H), X(x0 + sp), Y(H + rise), "#D8B26E", 2.8);
      else if (flat) out += ln_(X(x0), Y(H), X(x0 + sp), Y(H), "#D8B26E", 2.8);
      else out += ln_(X(x0), Y(H), X(x0 + sp / 2), Y(H + rise), "#D8B26E", 2.8) + ln_(X(x0 + sp / 2), Y(H + rise), X(x0 + sp), Y(H), "#D8B26E", 2.8);
      for (let i = 1; i <= ngc; i++) out += ln_(X(x0 + sp * i / (ngc + 1)), Y(0), X(x0 + sp * i / (ngc + 1)), Y(H), "#8FB3D1", 1, true);
    }
    out += ln_(X(0) - 6, Y(0), X(Wd) + 6, Y(0), "#5B6470", 1);
    out += txt(W / 2, base + 14, `Section · ${sps} × ${sp.toFixed(1)} m span · ${dec === "TRUSS" ? (TNAME[tk] || "trusses") : dec === "BEAM" ? "I-beam rafters" : "PEB"}`);
    // plan grid
    const top2 = base + 30, s2 = Math.min((W - 40) / len, 120 / Wd), px = (W - len * s2) / 2, bay = len / (nc - 1);
    const PX = x => px + x * s2, PY = y => top2 + y * s2;
    const braced = [0, nc - 2]; for (let b = 5; b < nc - 2; b += 5) braced.push(b);
    braced.forEach(b => { for (let k = 0; k < sps; k++) { out += ln_(PX(b * bay), PY(k * sp), PX((b + 1) * bay), PY((k + 1) * sp), "#F07A6B", 1) + ln_(PX(b * bay), PY((k + 1) * sp), PX((b + 1) * bay), PY(k * sp), "#F07A6B", 1); } });
    for (let r = 0; r < rows; r++) out += ln_(PX(0), PY(r * sp), PX(len), PY(r * sp), "#D8B26E", r === 0 || r === rows - 1 ? 1.6 : 1.2, r !== 0 && r !== rows - 1);
    for (let i = 0; i < nc; i++) out += ln_(PX(i * bay), PY(0), PX(i * bay), PY(Wd), "#3A4655", 1);
    for (let r = 0; r < rows; r++) for (let i = 0; i < nc; i++) out += `<rect x="${(PX(i * bay) - 3).toFixed(1)}" y="${(PY(r * sp) - 3).toFixed(1)}" width="6" height="6" fill="${r === 0 || r === rows - 1 ? "#8FB3D1" : "#F3EFE7"}"/>`;
    const hb = PY(Wd) + 16;
    out += txt(W / 2, hb, `Plan · ${rows} rows × ${nc} columns = ${rows * nc} · bays ${bay.toFixed(1)} m · red X = braced bays`);
    return `<svg viewBox="0 0 ${W} ${hb + 8}" width="100%" role="img" aria-label="Shed layout">${out}</svg><div class="lg"><span><i style="background:#8FB3D1"></i>Edge columns</span><span><i style="background:#F3EFE7"></i>Internal columns</span><span><i style="background:#D8B26E"></i>Rafter / truss · tie lines</span><span><i style="background:#F07A6B"></i>Bracing</span><span><i style="background:#8FB3D1;opacity:.6"></i>Dashed = gable wind columns</span></div>`;
  }
  const TNAME = { P: "Pratt truss", H: "Howe truss", F: "Fink truss", W: "Warren truss", PF: "Pratt flat truss", M: "mono-pitch truss" };
  const DRAW = {
    "ST5 Roof Truss Design": (sheet, page) => { const v = l => { const b = page.blocks.find(x => x.l === l); return b ? book.get(sheet, b.a) : null; }; const cut = t => String(t || "").split(" · ")[0];
      const all = () => `<details class="tg"><summary>See all truss types</summary>` + [["Pratt (pitched)", "P", "Diagonals in tension – most common for sheds 12–24 m"], ["Howe (pitched)", "H", "Diagonals in compression – short / medium spans"], ["Fink / W (pitched)", "F", "W-shaped web, light – pitched roofs up to ~15 m"], ["Warren (parallel chord)", "W", "Zig-zag web – flat roof, long spans"], ["Pratt (parallel chord)", "PF", "Flat roof truss – pipe-rack & bridge type"]].map(t => `<div class="tg-i"><b>${t[0]}</b><span>${t[2]}</span>${drawTruss(t[1], 15, t[1] === "W" || t[1] === "PF" ? 1.5 : 3, 8, []).replace(/<div class="lg">[\s\S]*$/, "")}</div>`).join("") + `</details>`;
      return { t: "Truss drawing", f: () => drawTruss(v("Type key"), +v("Truss length (span)"), +v("Rise / depth used"), +v("Panels used"), [cut(v("TOP CHORD")), cut(v("BOTTOM CHORD")), cut(v("WEB MEMBERS"))]), x: all }; },
    "ST4 Shed Structure Design": (sheet, page) => { const v = l => { const b = page.blocks.find(x => x.l === l); return b ? book.get(sheet, b.a) : null; };
      return { t: "Column layout & frame sketch", f: () => { const d = v("Decision"); return drawShed(d, +v("Shed width"), +v("Shed length"), +v("Eave (column) height"), +v("Column rows used"), +v("Columns in each row"), +(d === "TRUSS" ? v("Truss rise / depth") : v("Roof rise – beam roof")), +v("Braced bays"), +v("Gable wind columns per span per end"), v("Roof shape"), v("Truss type key")); } }; },
  };
  function renderCalc2(sheet, page) {
    ups = []; curSheet = sheet;
    const m = meta[sheet] || { code: "", title: sheet, g: "" };
    chrome(m.title, m.g, { group: m.g, back: true, reset: true, hints: true });
    view.innerHTML = "";
    const ins = [], calc = [], res = [], notes = [];
    let inRes = false;
    for (const b of page.blocks) {
      if (b.t === "sec") { inRes = /RESULT/i.test(b.x); continue; }
      if (b.t === "in") ins.push(b);
      else if (b.t === "note") notes.push(b.x);
      else if (b.res || b.main || b.wide || inRes) res.push(b);
      else if (!/^Internal$/i.test(b.n || "")) calc.push(b);
    }
    const heroB = res.find(b => b.main) || res.find(b => b.big) || res.find(b => b.num) || res[0];
    const sts = res.filter(b => b.st && b !== heroB);
    const verdictB = sts.find(b => /DECISION|STATUS|OVERALL|VERDICT/i.test(b.l)) || sts.find(b => /^checks?$/i.test(b.l.trim())) || sts[0];
    const rest = res.filter(b => b !== heroB && b !== verdictB);
    const numRes = rest.filter(b => b.num && !b.wide);
    const sideB = numRes.find(b => b.main || b.big) || numRes[0];
    const textRes = rest.filter(b => !numRes.includes(b));
    // hero card
    const hero = h("section", { class: "card fade" });
    hero.append(h("div", { class: "hero-top" }, h("span", { class: "pill" }, heroB ? sentence(heroB.l).toUpperCase().slice(0, 40) : "RESULT"), h("span", { class: "pill g" }, svg(ICON[m.g] || ICON.Process, "2"), SHORT[m.g] || m.g)));
    if (heroB) {
      const bv = h("span", { class: "big" }), bu = h("span", { class: "big-u" }, unit(heroB.u));
      const left = h("div", { class: "hero-l" }, h("div", null, bv, bu), heroB.n && !/^Internal$/.test(heroB.n) ? h("div", { class: "big-l" }, heroB.n) : null);
      bind(sheet, heroB.a, v => { const t = strip(show(v, heroB.nf)); bv.textContent = t; bv.classList.toggle("long", t.length > 6); bv.classList.toggle("xlong", t.length > 22); bu.hidden = typeof v !== "number" || /%/.test(heroB.nf || ""); });
      const row = h("div", { class: "hero-main" }, left);
      if (sideB) { const sv = h("div", { class: "side-v" }); row.append(h("div", { class: "side" }, h("div", { class: "side-l" }, sentence(sideB.l)), sv, h("div", { class: "side-u" }, unit(sideB.u)))); bind(sheet, sideB.a, v => { sv.textContent = show(v, sideB.nf); }); }
      hero.append(row);
    }
    if (verdictB) {
      const vt = h("div", { class: "vt" }), ic = h("span"), vb = h("div", { class: "verdict" }, ic, vt);
      bind(sheet, verdictB.a, v => { const sc = statusOf(v); vb.className = "verdict " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); vt.textContent = strip(show(v, verdictB.nf)); });
      hero.append(vb);
    }
    if (GAUGES[sheet]) hero.append(gauge(sheet, GAUGES[sheet](page)));
    const tblH = textRes.find(b => /^Table columns/.test(b.l)), tblR = textRes.filter(b => /^Table row/.test(b.l));
    if (tblH) {
      const wrap = h("div", { class: "stbl-w" }), cap = h("div", { class: "stbl-c" }, (/^SM/.test(sheet) ? "Steam table" : /^W9/.test(sheet) ? "Score table" : "Property table") + sentence(tblH.l).replace(/^Table columns/i, "")), tb = h("table", { class: "stbl" });
      const head = h("tr"), body = [];
      tb.append(h("thead", null, head));
      const tbody = h("tbody"); tb.append(tbody);
      bind(sheet, tblH.a, v => { head.innerHTML = ""; String(v || "").split(" │ ").forEach(x => head.append(h("th", null, x))); });
      tblR.forEach(b => { const tr = h("tr", { class: /this point/.test(b.l) ? "on" : "" }); tbody.append(tr); bind(sheet, b.a, v => { tr.innerHTML = ""; const parts = String(v || "").split(" │ "); tr.hidden = parts.length < 2; parts.forEach(x => tr.append(h("td", null, x))); }); });
      wrap.append(cap, tb); hero.append(wrap);
    }
    const kvRes = textRes.filter(b => b !== tblH && !tblR.includes(b));
    if (kvRes.length) {
      const kv = h("div", { class: "kv" });
      kvRes.forEach(b => {
        const t = h("div", { class: "kv-v" }), ic = h("span", { class: "kv-i" }), row = h("div", { class: "kv-r" }, h("div", { class: "kv-l" }, sentence(b.l)), h("div", { class: "kv-x" }, ic, t));
        bind(sheet, b.a, v => { const sc = statusOf(v); row.className = "kv-r " + sc + (b.big || b.main ? " key" : ""); ic.innerHTML = ""; if (sc) ic.append(svg(iconFor(sc), "2")); t.textContent = typeof v === "number" ? show(v, b.nf) + (unit(b.u) ? " " + b.u : "") : strip(show(v, b.nf)) + (unit(b.u) && typeof v === "string" && v.length < 14 && v !== "-" ? " " + b.u : ""); row.hidden = v === null || v === ""; });
        kv.append(row);
      });
      hero.append(kv);
    }
    const stats = numRes.filter(b => b !== sideB);
    if (stats.length) {
      const st = h("div", { class: "stats" });
      stats.forEach(b => { const v = h("div", { class: "st-v" }), cell = h("div", null, h("div", { class: "st-l" }, sentence(b.l)), v); st.append(cell); bind(sheet, b.a, x => { v.textContent = show(x, b.nf); const u = unit(b.u); if (u && typeof x === "number" && !(u === "%" && /%/.test(b.nf || ""))) v.append(h("small", null, u)); }); });
      hero.append(st);
    }
    const topIns = ins.length > 0 && (ins.length <= 2 || /^(W\d|ST[345]|SM\d|PR10|M9|H7|H8|SA\d)/.test(m.code || ""));
    if (topIns) {
      const c = h("section", { class: "card fade" });
      ins.forEach(b => { const u = unit(b.u); c.append(h("label", { class: "f stack" }, h("span", { class: "f-l" }, b.l), h("span", { class: "box" }, inputEl(sheet, b), u ? h("span", { class: "u" }, u) : null))); });
      view.append(c); ins.length = 0;
    }
    view.append(hero);
    if (DRAW[sheet]) { const d = DRAW[sheet](sheet, page), box = h("div", { class: "drw" }); const ex = h("div"); if (d.x) ex.innerHTML = d.x(); view.append(h("section", { class: "card" }, h("div", { class: "grp-t" }, d.t), box, ex)); ups.push(() => { box.innerHTML = d.f(); }); }
    // related calculators
    const i = order.indexOf(sheet), prev = order[i - 1], next = order[i + 1];
    const chip = (x, pre, post) => h("button", { class: "rc", onclick: () => go(x.s) }, pre || "", h("span", { class: "rc-i" }, calcIcon(x)), x.title.split(/[–,(]/)[0].trim(), post || "");
    const rel = h("div", { class: "rel" });
    if (prev && meta[prev]) rel.append(chip(meta[prev], "‹ "));
    (gmap[m.g] || []).filter(x => x.s !== sheet && x.s !== prev && x.s !== next).forEach(x => rel.append(chip(x)));
    if (next && meta[next]) rel.append(chip(meta[next], "", " ›"));
    view.append(rel);
    // tabs
    const tables = (page.tables || []).filter(t => t.rows.length);
    const tabs = [["Inputs", ins.length], ["Calculation", calc.length], ["Table", tables.length], ["Notes", 1]].filter(t => t[1]);
    const bar = h("div", { class: "tabs", role: "tablist" }), panes = {};
    const pane = h("div");
    const showTab = name => { bar.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.t === name)); for (const k in panes) panes[k].hidden = k !== name; };
    tabs.forEach(([name, n]) => bar.append(h("button", { class: "tab", "data-t": name, role: "tab", onclick: () => showTab(name) }, name, name === "Calculation" ? h("small", null, n) : null)));
    view.append(bar, pane);
    if (ins.length) {
      const c = h("section", { class: "card" }, h("div", { class: "grp-t" }, "Inputs", h("span", null, "edit")));
      ins.forEach(b => {
        const def = defaultOf(sheet, b.a), stack = isText(b);
        const u = unit(b.u);
        c.append(h("label", { class: "f" + (stack ? " stack" : "") }, h("span", { class: "f-l" }, b.l, def && def.f ? h("em", null, "linked") : null), h("span", { class: "box" }, inputEl(sheet, b), u ? h("span", { class: "u" }, u) : null), b.n && !/^(select from list|dropdown)$/i.test(b.n) ? h("span", { class: "f-h", hidden: !hints }, b.n) : null));
      });
      panes.Inputs = c; pane.append(c);
    }
    if (calc.length) {
      const c = h("section", { class: "card" });
      calc.forEach(b => {
        if (!b.num) { const t = h("div", { class: "chk-t" }), ic = h("span"), row = h("div", { class: "chk" }, ic, h("div", { class: "chk-l" }, sentence(b.l)), t); bind(sheet, b.a, v => { if (typeof v === "number") { row.className = "chk"; ic.innerHTML = ""; t.textContent = show(v, b.nf) + (unit(b.u) ? " " + b.u : ""); return; } const sc = statusOf(v); row.className = "chk " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); t.textContent = strip(show(v)); }); c.append(row); return; }
        const rv = h("span", { class: "r-v" });
        c.append(h("div", { class: "r" }, h("span", { class: "r-l" }, sentence(b.l)), rv));
        bind(sheet, b.a, v => { rv.textContent = show(v, b.nf); const u = unit(b.u); if (u && typeof v === "number") rv.append(h("small", null, u)); });
      });
      panes.Calculation = c; pane.append(c);
    }
    if (tables.length) {
      const wrap = h("div");
      tables.forEach(t => {
        const tb = h("tbody");
        const hasHead = t.head.some(x => x);
        const tbl = h("table", { class: "tbl" }, hasHead ? h("thead", null, h("tr", null, t.head.map(x => h("th", null, x)))) : null, tb);
        t.rows.forEach(r => {
          const tr = h("tr"), tds = r.map((c, j) => { const td = h("td"); bind(sheet, c.a, v => { let s = show(v, c.nf); if (c.ua) { const u = book.get(sheet, c.ua); if (u && s !== "–") s += " " + u; } td.textContent = s === "–" && j === 0 ? "" : s; td.className = /^[ABX]$/.test(s) ? "abc " + s : (typeof v === "string" && s.length > 14 ? "tx" : ""); }); return td; });
          tds.forEach(td => tr.append(td));
          ups.push(() => { tr.className = /SELECTED|◄/.test(tr.textContent) ? "sel" : ""; tr.hidden = tds.length > 1 && tds.slice(1).every(td => ["–", "", "0"].includes(td.textContent)); });
          tb.append(tr);
        });
        const title = (t.title || "Table").replace(/^\d+\.\s*/, "").replace(/\s*\(auto\)/i, "");
        wrap.append(h("section", { class: "card" }, h("div", { class: "grp-t" }, sentence(title)), h("div", { class: "scroll" }, tbl), (t.notes || []).map(n => h("p", { class: "note" }, n))));
      });
      panes.Table = wrap; pane.append(wrap);
    }
    const desc = (page.desc || "").replace(/^\[[A-Z0-9]+\]\s*/, "").replace(/Fill only the yellow cells \(blue text\)\.\s*/, "").replace(/^Enter the yellow cells\.\s*/, "");
    panes.Notes = h("section", { class: "card" }, h("p", { class: "note" }, desc), notes.map(n => h("p", { class: "note" }, n)));
    pane.append(panes.Notes);
    showTab(tabs[0][0]);
    refresh();
  }

  // ------------------------------------------------------------ BOM / FMEA pages
  function renderGrid(sheet, page) {
    ups = []; curSheet = sheet;
    const m = meta[sheet] || { code: "", title: sheet, g: "" };
    chrome(m.title, m.g, { group: m.g, back: true, reset: true });
    view.innerHTML = "";
    const rows = page.rows.filter(r => r.r !== 2);
    const txtCol = {};
    rows.forEach(r => r.c.forEach((c, j) => { if (c && c.k === "in" && !c.dv) { const d = defaultOf(sheet, c.a); if (d && typeof d.v === "string") txtCol[j] = true; } }));
    const hi = rows.findIndex(r => r.c.filter(c => c && c.h).length >= 3);
    const head = hi >= 0 ? rows[hi].c.map(c => c ? String(book.get(sheet, c.a) || "") : "") : [];
    const kv = list => {
      const card = h("section", { class: "card fade" }); const items = []; let seq = 0;
      for (const r of list) {
        let label = null, labCol = null, last = null;
        r.c.forEach((c, j) => {
          if (!c) { last = null; return; }
          if (c.k === "t") {
            const tx = String(book.get(sheet, c.a) ?? "");
            if (last && last.j === j - 1 && !last.u && !/:\s*$/.test(tx)) { last.u = tx; if (last.box) last.box.append(h("span", { class: "u" }, tx)); else last.ov.dataset.u = tx; return; }
            if (c.b && !r.c.slice(j + 1).some(x => x && x.k !== "t")) { items.push({ col: j, hd: true, el: h("div", { class: "grp-t" }, sentence(tx)), n: seq++ }); return; }
            label = tx.replace(/:\s*$/, ""); labCol = j; return;
          }
          let el; const rec = { j };
          if (c.k === "in") { const bx = h("span", { class: "box" }, inputEl(sheet, { a: c.a, dv: c.dv, l: label || c.a })); el = h("label", { class: "f" }, h("span", { class: "f-l" }, label || ""), bx); rec.box = bx; }
          else if (c.nf === "@" || /DECISION/i.test(label || "")) { const vt = h("div", { class: "vt" }), ic = h("span"); el = h("div", { class: "verdict" }, ic, vt); bind(sheet, c.a, v => { const sc = statusOf(v); el.className = "verdict " + sc; ic.innerHTML = ""; ic.append(svg(iconFor(sc), "2")); vt.textContent = strip(show(v, c.nf)); }); }
          else { const ov = h("span", { class: "r-v" }); rec.ov = ov; el = h("div", { class: "r" }, h("span", { class: "r-l" }, label || ""), ov); bind(sheet, c.a, v => { ov.textContent = show(v, c.nf); if (ov.dataset.u) ov.append(h("small", null, ov.dataset.u)); }); }
          items.push({ col: labCol !== null ? labCol : j, el, n: seq++ }); last = rec; label = null; labCol = null;
        });
      }
      const hc = items.filter(x => x.hd).map(x => x.col).sort((a, b) => a - b);
      items.forEach(x => { let b = -1; for (const c of hc) if (c <= x.col) b = c; x.b = b; });
      items.sort((x, y) => x.b - y.b || (x.hd ? -1 : y.hd ? 1 : x.n - y.n)).forEach(x => card.append(x.el));
      return card;
    };
    if (hi < 0) { view.append(kv(rows)); refresh(); return; }
    const pre = rows.slice(0, hi), data = [], post = [];
    rows.slice(hi + 1).forEach(r => (r.c.filter(Boolean).length >= 3 && !post.length ? data : post).push(r));
    if (pre.length) view.append(kv(pre));
    const used = r => r.c.some(c => c && c.k === "in" && (() => { const v = book.get(sheet, c.a); return v !== null && v !== ""; })());
    const cards = data.map((r, idx) => {
      const num = r.c[0] && r.c[0].k !== "in" ? book.get(sheet, r.c[0].a) : idx + 1;
      const g = h("div", { class: "ig" });
      r.c.forEach((c, j) => {
        if (!c || (j === 0 && c.k !== "in")) return;
        const lab = (head[j] || "").replace(/\s+/g, " ");
        if (c.k === "f" && /what to enter|help/i.test(lab)) { const sp = h("span"); bind(sheet, c.a, v => { const s = show(v, c.nf); sp.textContent = s === "–" ? "" : s; }); g.append(h("div", { class: "ihelp" }, sp)); return; }
        if (c.k === "in") g.append(h("label", null, h("span", { class: "f-l" }, lab), h("span", { class: "box" }, inputEl(sheet, { a: c.a, dv: c.dv, l: lab, txt: txtCol[j] }))));
        else { const val = h("div", { class: "val" }); bind(sheet, c.a, v => { val.textContent = strip(show(v, c.nf)); val.className = "val " + statusOf(v); }); g.append(h("div", null, h("span", { class: "f-l" }, lab), val)); }
      });
      const card = h("div", { class: "item" }, h("div", { class: "item-h" }, h("span", null, "Item " + num)), g);
      card._u = used(r); return card;
    });
    let shown = 0; cards.forEach((c, i) => { if (c._u) shown = i + 1; }); shown = Math.min(cards.length, shown + 1);
    const add = h("button", { class: "btn solid", type: "button" }, "+ Add item");
    const paint = () => { cards.forEach((c, i) => c.hidden = i >= shown); add.hidden = shown >= cards.length; };
    add.addEventListener("click", () => { shown = Math.min(cards.length, shown + 1); paint(); const c = cards[shown - 1]; c.scrollIntoView({ block: "center" }); const f = c.querySelector(".inp"); if (f) f.focus({ preventScroll: true }); });
    view.append(h("div", { class: "gh" }, svg(ICON[m.g] || ICON.Process), "Items"));
    cards.forEach(c => view.append(c)); paint(); view.append(add);
    if (post.length) view.append(kv(post));
    refresh();
  }

  // ------------------------------------------------------------ reference data
  function renderData() {
    ups = []; curSheet = null;
    chrome("Reference data", "Tables used by the calculators", { group: "Home", back: true });
    view.innerHTML = "";
    const txt = v => v === null ? "" : typeof v === "number" ? String(parseFloat(v.toPrecision(8))) : XL.isErr(v) ? v.code : String(v);
    Object.keys(D.pages).filter(k => D.pages[k].type === "data").forEach(k => {
      const pg = D.pages[k], sh = pg.sheet;
      view.append(h("div", { class: "gh" }, svg(ICON.Data), pg.title));
      let tb = null;
      for (const r of pg.rows) {
        const vals = r.c.map(a => a ? book.get(sh, a) : null);
        if (r.k === "h") {
          const note = vals.slice(1).filter(v => v !== null && v !== "").map(txt).join(" ");
          const tbl = h("table", { class: "dtbl" }); tb = h("tbody"); tbl.append(tb);
          view.append(h("details", { class: "card" }, h("summary", null, h("span", null, txt(vals[0])), svg('<path d="M6 9l6 6 6-6"/>')), note ? h("p", { class: "note" }, note) : null, h("div", { class: "scroll" }, tbl)));
          continue;
        }
        if (!tb) continue;
        const tr = h("tr", { class: r.k === "s" ? "hd" : "" }); vals.forEach(v => tr.append(h("td", null, txt(v)))); tb.append(tr);
      }
    });
  }

  function renderAbout() {
    ups = []; curSheet = null;
    chrome("About", "EngCalc", { group: "About", back: true });
    view.innerHTML = "";
    const P = t => h("p", { class: "ab-p" }, t);
    const objectives = ["Simplify complex engineering calculations.", "Reduce manual calculation time and repetitive work.", "Support mechanical design and process engineering.", "Assist in maintenance planning and troubleshooting.", "Improve engineering productivity and decision-making.", "Provide a centralized calculation platform."];
    const mark = svg('<rect x="1" y="1" width="22" height="22" rx="6" fill="#18232F" stroke="#5B4A2C" stroke-width=".8"/><circle cx="12" cy="12" r="5.2" stroke="#D8B26E" stroke-width="1.6"/><circle cx="12" cy="12" r="1.6" fill="#D8B26E" stroke="none"/><path d="M12 3.6v2.6M12 17.8v2.6M3.6 12h2.6M17.8 12h2.6" stroke="#F3EFE7" stroke-width="1.6"/>');
    view.append(h("section", { class: "card ab-hero" }, mark, h("div", null, h("b", null, "EngCalc"), h("span", null, D.index.length + " engineering calculators"))));
    view.append(h("section", { class: "card" },
      h("div", { class: "grp-t" }, "About this application"),
      P("This application is a comprehensive Excel-based engineering toolkit developed to simplify and streamline various mechanical engineering calculations, design activities, and technical decision-making processes."),
      P("It brings together a wide range of engineering calculators covering mechanical design, equipment sizing, piping systems, pressure vessels, tanks, thermodynamics, fluid mechanics, maintenance, utilities, and process engineering."),
      P("The primary purpose of developing this application was to create a practical, user-friendly, and efficient engineering solution for my own professional use — minimizing repetitive manual calculations, saving valuable time, improving calculation accuracy, and supporting faster, data-driven engineering decisions."),
      P("The application is designed with a minimal-input approach, allowing users to obtain useful engineering results quickly and efficiently.")));
    view.append(h("section", { class: "card" }, h("div", { class: "grp-t" }, "Key objectives"),
      h("ul", { class: "ab-list" }, objectives.map(o => h("li", null, svg(OK_I, "2"), h("span", null, o))))));
    const row = (icon, label, value, href) => h("a", { class: "ab-c", href }, h("span", { class: "ab-ci" }, svg(icon)), h("span", null, h("small", null, label), h("b", null, value)));
    view.append(h("section", { class: "card ab-dev" },
      h("div", { class: "ab-k" }, "Design & developed by"),
      h("div", { class: "ab-name" }, "MD. ARIFUL ISLAM"),
      h("div", { class: "ab-deg" }, "B. Sc. in Mechanical Engineer"),
      row('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', "Email", "arifulislam.me@gmail.com", "mailto:arifulislam.me@gmail.com"),
      row('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', "Phone", "+880 1779-111833", "tel:+8801779111833"),
      h("p", { class: "ab-tag" }, "Developed for engineering excellence, efficiency, and continuous improvement.")));
    view.append(h("p", { class: "foot ab-copy" }, "© 2026 MD. Ariful Islam. All Rights Reserved."));
  }
  function route() {
    const k = location.hash.slice(1);
    view.classList.remove("fade"); void view.offsetWidth; view.classList.add("fade");
    window.scrollTo(0, 0);
    if (k === "reference-data") return renderData();
    if (k === "about") return renderAbout();
    if (gBySlug[k]) return renderGroup(gBySlug[k]);
    const sheet = bySlug[k];
    if (sheet && D.pages[sheet].type !== "data") { const p = D.pages[sheet]; return p.type === "grid" ? renderGrid(sheet, p) : p.v === 2 ? renderCalc2(sheet, p) : renderCalc(sheet, p); }
    renderHome();
  }
  window.addEventListener("hashchange", route);
  let deferred = null; const ib = $("#install");
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; ib.style.display = "inline-block"; });
  ib.addEventListener("click", async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; ib.style.display = "none"; });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) { try { navigator.serviceWorker.register("sw.js").catch(() => { }); } catch (e) { /* unsupported */ } }
  buildDock();
  route();
})();
