// UNSPSC phase lookup — static data, no backend.
// Data is sharded by segment: data/<first-two-digits>.json
// Each row is [code, VA phase/level, description].
// Only the segment being searched is downloaded, then cached.
const PHASE_INFO = {
  "Phase 1": { color: "#2fbf71", definition: "Basic supplies not specific to patient care.", examples: "Trash bags, printer paper, paper clips, pens" },
  "Phase 2": { color: "#f2c94c", definition: "Essential supplies used in all clinical settings; found in every hospital.", examples: "Cotton balls, bandages, gauze" },
  "Phase 3": { color: "#f2994a", definition: "Supplies with clinical staff preferences for brands or features.", examples: "IV catheters, gloves, needles" },
  "Phase 4": { color: "#eb5757", definition: "Highly specialized supplies with strong physician preferences.", examples: "Joint implants, drug-eluting stents, trocars, suture" },
};
const segmentCache = {};
async function loadSegment(segment) {
  if (!segmentCache[segment]) {
    const response = await fetch(`data/${segment}.json`);
    if (!response.ok) return null;
    segmentCache[segment] = await response.json();
  }
  return segmentCache[segment];
}
function escapeHtml(text) {
  return String(text ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
function renderResult(resultBox, rows, note) {
  const items = rows.map(([code, phase, description]) => {
    const info = PHASE_INFO[String(phase).slice(0, 7)] || {};
    return `
        <p><strong>UNSPSC Code:</strong> ${escapeHtml(code)}</p>
        <p><strong>Phase:</strong> <span class="phase-badge" style="--phase-color:${info.color || "#9d47ff"}">${escapeHtml(phase)}</span></p>
        ${info.definition ? `<p class="phase-definition">${escapeHtml(info.definition)}</p><p class="phase-examples"><strong>Examples:</strong> ${escapeHtml(info.examples)}</p>` : ""}
        <p><strong>Description:</strong> ${escapeHtml(description)}</p>`;
  }).join("<hr>");
  resultBox.innerHTML = (note ? `<p>${escapeHtml(note)}</p>` : "") + items;
  resultBox.classList.add("visible");
}
async function lookupUnspsc() {
  const input = document.getElementById("unspscInput").value.replace(/\D/g, "");
  const resultBox = document.getElementById("lookupResult");
  if (!input) {
    resultBox.innerHTML = "<p>Please enter a UNSPSC code.</p>";
    resultBox.classList.add("visible");
    return;
  }
  const segment = input.slice(0, 2);
  let rows;
  try { rows = await loadSegment(segment); } catch (error) { console.error(error); rows = null; }
  if (!rows) {
    resultBox.innerHTML = `<p>No data loaded for segment ${escapeHtml(segment)} yet. Segment 42 (medical) is currently available.</p>`;
    resultBox.classList.add("visible");
    return;
  }
  const exact = rows.filter(([code]) => code === input);
  if (exact.length) { renderResult(resultBox, exact); return; }
  const partial = rows.filter(([code]) => code.startsWith(input)).slice(0, 10);
  if (partial.length) { renderResult(resultBox, partial, `No exact match for ${input}. Closest matches:`); return; }
  resultBox.innerHTML = `<p>No match found for ${escapeHtml(input)}.</p>`;
  resultBox.classList.add("visible");
}
document.getElementById("lookupBtn").addEventListener("click", lookupUnspsc);
document.getElementById("unspscInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") lookupUnspsc();
});
