// UOM Translator — Medline packaging string -> UCHealth format
// Same logic as the ConvertUOM Excel function.
function normalizeUOM(u) {
  u = String(u).trim().toUpperCase();
  if (u === "CS") return "CA";
  if (u === "GB") return "BG";
  return u;
}
function convertUOM(input) {
  const str = String(input || "").trim();
  if (!str) return "";
  const pairs = [];
  const numerators = new Set(), denominators = new Set();
  for (const m of str.matchAll(/(\d+)\s*([A-Za-z]+)\s*\/\s*([A-Za-z]+)/g)) {
    const qty = parseInt(m[1], 10);
    const num = normalizeUOM(m[2]), den = normalizeUOM(m[3]);
    if (num !== den) { pairs.push([qty, num, den]); numerators.add(num); denominators.add(den); }
  }
  if (!pairs.length) {
    const single = str.match(/^\s*1?\s*([A-Za-z]+)\s*$/);
    if (!single) return "";
    const u = normalizeUOM(single[1]);
    return u === "EA" ? "1EA" : `1${u}/1EA`;
  }
  let base = [...numerators].find(u => !denominators.has(u)) || pairs[0][1];
  const totals = { [base]: 1 };
  let changed = true;
  while (changed) {
    changed = false;
    for (const [qty, num, den] of pairs) {
      if (num in totals && !(den in totals)) { totals[den] = qty * totals[num]; changed = true; }
    }
  }
  const levels = Object.keys(totals).sort((a, b) => totals[b] - totals[a]);
  let result = "1" + levels[0];
  for (let i = 1; i < levels.length; i++) {
    const label = i === levels.length - 1 ? "EA" : levels[i];
    result += `/${Math.floor(totals[levels[i-1]] / totals[levels[i]])}${label}`;
  }
  if (levels.length === 1) result += "/1EA";
  return result;
}
function escapeHtml(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");}
function translateOne() {
  const input = document.getElementById("uomInput").value;
  const box = document.getElementById("uomResult");
  const out = convertUOM(input);
  box.innerHTML = out
    ? `<p><strong>Medline:</strong> ${escapeHtml(input.trim())}</p><p><strong>UCHealth:</strong> <span class="phase-badge" style="--phase-color:#2fbf71">${escapeHtml(out)}</span></p>`
    : `<p>Couldn't read that packaging string. Try a format like <strong>72 EA/CS - 12 EA/BX</strong>.</p>`;
  box.classList.add("visible");
}
document.getElementById("uomBtn").addEventListener("click", translateOne);
document.getElementById("uomInput").addEventListener("keydown", e => { if (e.key === "Enter") translateOne(); });
document.querySelectorAll(".example-chip").forEach(chip => chip.addEventListener("click", () => {
  document.getElementById("uomInput").value = chip.dataset.example;
  translateOne();
}));
let lastBatch = [];
document.getElementById("batchBtn").addEventListener("click", () => {
  const lines = document.getElementById("batchInput").value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  lastBatch = lines.map(line => [line, convertUOM(line)]);
  const rows = lastBatch.map(([a,b]) => `<tr><td>${escapeHtml(a)}</td><td><strong>${escapeHtml(b || "—")}</strong></td></tr>`).join("");
  document.getElementById("batchResult").innerHTML =
    `<table class="batch-table"><thead><tr><th>Medline</th><th>UCHealth</th></tr></thead><tbody>${rows}</tbody></table>`;
  document.getElementById("copyBtn").disabled = !lastBatch.length;
});
document.getElementById("copyBtn").addEventListener("click", async (e) => {
  await navigator.clipboard.writeText(lastBatch.map(([a,b]) => `${a}\t${b}`).join("\n"));
  e.target.textContent = "Copied!";
  setTimeout(() => e.target.textContent = "Copy results", 1600);
});
