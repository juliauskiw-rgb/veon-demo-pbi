// @ts-nocheck
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const f = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"), d = (x) => String(+x.toFixed(x < 1 ? 2 : 1)).replace(".", ",");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const run = new WeakMap();
const tween = (el, ms, fn) => { cancelAnimationFrame(run.get(el)); if (calm) return fn(1); const t0 = performance.now(); const s = (t) => { const k = Math.min(1, (t - t0) / ms); fn(1 - (1 - k) ** 3); if (k < 1) run.set(el, requestAnimationFrame(s)); }; run.set(el, requestAnimationFrame(s)); };
const led = (el, v) => { const a = +(el.dataset.v || v); el.dataset.v = v; tween(el, 350, (k) => (el.textContent = f(a + (v - a) * k))); };
const radios = (box, sel, pick) => { const L = () => $$(sel).filter((e) => e.offsetParent); const set = (e, go) => { $$(sel).forEach((x) => { x.setAttribute("aria-checked", x === e); x.tabIndex = x === e ? 0 : -1; }); if (go) e.focus(); pick(e); };
  box.addEventListener("click", (e) => { const t = e.target.closest(sel); if (t) set(t); });
  box.addEventListener("keydown", (e) => { const l = L(), i = l.indexOf(document.activeElement); if (i < 0) return; const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); set(l[(n + l.length) % l.length], true); }); return set; };

// Hero: price board and total
const vol = $("#vol"), vr = $("#vr"); let G = $('.grade[aria-checked="true"]');
const V = () => Math.min(200, Math.max(0.5, parseFloat(String(vol.value).replace(",", ".")) || 0.5));
const hero = () => { $("#ct").textContent = `Бетон ${G.dataset.grade}, ${d(V())} м³`; led($("#sum"), Math.round(V() * G.dataset.p)); vr.value = V(); vr.style.setProperty("--p", ((Math.min(60, V()) - 1) / 59) * 100 + "%"); };
radios($("#grades"), ".grade", (e) => { G = e; hero(); });
vol.addEventListener("input", hero); vol.addEventListener("change", () => { vol.value = V(); hero(); });
vr.addEventListener("input", () => { vol.value = vr.value; hero(); });
$("#vm").onclick = () => { vol.value = Math.max(0.5, V() - 1); hero(); }; $("#vp").onclick = () => { vol.value = Math.min(200, V() + 1); hero(); };
$("#allg").onclick = (e) => { const o = $("#grades").classList.toggle("is-all"); e.target.setAttribute("aria-expanded", o); e.target.textContent = o ? "Показати основні" : "Показати всі марки"; };
hero(); setTimeout(() => $(".board").classList.remove("boot"), 1000);

// Products: item [name, L, W, H, weight, per truck, price]; rings: [name, inner, outer, H, weight, per truck, price, hatch]
const data = JSON.parse($("#pd").textContent), size = $("#size"), qty = $("#qty"); let g = data.find((x) => x.k === "fbs"), it = g.items[1], cur = null;
const Q = () => Math.min(5000, Math.max(1, Math.round(+qty.value) || 1));
const plural = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
const svg = $("#draw"), P = (a) => a.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
const txt = (x, y, s, a = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${s}</text>`;
const section = (k, W, H) => k === "fl" ? [[0, 0], [W, 0], [W, H * 0.4], [W * 0.78, H], [W * 0.22, H], [0, H * 0.4]] : k === "lot" ? [[0, 0], [W * 0.14, 0], [W * 0.18, H * 0.82], [W * 0.82, H * 0.82], [W * 0.86, 0], [W, 0], [W, H], [0, H]] : k === "of" ? [[W * 0.2, 0], [W * 0.8, 0], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H], [0, H]];
const paint = (k, v, name) => {
  let [L, W, H, hole] = v, o = "";
  if (k === "ring") {
    const D = W, s = Math.min(380 / D, 220 / (H + D * 0.34)), R = (D / 2) * s, r = ((L || hole) / 2) * s, e = 0.34, cx = 320, y1 = 190 - (H * s) / 2, y2 = y1 + H * s;
    o = `<path class="fr" d="M${cx - R} ${y1}V${y2}A${R} ${R * e} 0 0 0 ${cx + R} ${y2}V${y1}"/><ellipse class="tp" cx="${cx}" cy="${y1}" rx="${R}" ry="${R * e}"/>` + (r > 1 ? `<ellipse class="ho" cx="${cx}" cy="${y1}" rx="${r}" ry="${r * e}"/>` : "");
    const y = y2 + R * e + 14; o += `<path class="dm" d="M${cx - R} ${y}H${cx + R}M${cx + R + 16} ${y1}V${y2}"/>` + txt(cx, y + 24, `зовні ${f(W)}`) + txt(cx + R + 26, (y1 + y2) / 2 + 6, f(H), "start") + (r > 1 ? txt(cx, Math.max(24, y1 - R * e - 14), `${L ? "всередині" : "отвір"} ${f(L || hole)}`) : "");
  } else {
    const plate = k === "og" && name[0] === "3", F = plate ? L : W, D = plate ? W : L, kx = 0.78, ky = 0.36, s = Math.min(430 / (F + D * kx), 240 / (H + D * ky)), dx = D * kx * s, dy = D * ky * s;
    const w = (F + D * kx) * s, h = (H + D * ky) * s, x0 = 320 - w / 2, y0 = 180 + h / 2, c = section(k === "og" && !plate ? "of" : k, F, H).map(([x, y]) => [x0 + x * s, y0 - y * s]), b = c.map(([x, y]) => [x + dx, y - dy]);
    c.forEach((p, i) => { const j = (i + 1) % c.length, q = c[j], nx = q[0] - p[0], ny = q[1] - p[1]; if (nx * -dy - ny * dx > 0.01) o += `<polygon class="${Math.abs(ny) < Math.abs(nx) * 1.2 ? "tp" : "sd"}" points="${P([p, q, b[j], b[i]])}"/>`; });
    o += `<polygon class="fr" points="${P(c)}"/>`;
    if (k === "pk") { const n = W > 1300 ? 7 : 6; for (let i = 0; i < n; i++) o += `<circle class="ho" cx="${x0 + ((i + 0.5) / n) * F * s}" cy="${y0 - (H * s) / 2}" r="${Math.min(H * 0.36, (F / n) * 0.4) * s}"/>`; }
    const xe = x0 + F * s;
    o += `<path class="dm" d="M${x0} ${y0 + 14}H${xe}M${xe + 12} ${y0 + 6}L${xe + dx + 12} ${y0 - dy + 6}M${x0 - 14} ${y0}V${y0 - H * s}"/>` + txt((x0 + xe) / 2, y0 + 38, f(F)) + txt(xe + dx / 2 + 26, y0 - dy / 2 + 24, f(D), "start") + txt(x0 - 22, y0 - (H * s) / 2 + 6, f(H), "end");
  }
  svg.innerHTML = o;
};
const cells = (n) => { const r = n <= 6 ? 1 : n <= 16 ? 2 : n <= 30 ? 3 : 4; return [Math.ceil(n / r), r]; };
let lastN = 0, lastF = 0;
const truck = () => {
  const n = it[5], m = Math.min(n, 40), [c, r] = cells(m), q = Q(), last = q % n || n, fill = Math.max(1, Math.round((last / n) * m)), w = 452 / c, h = 84 / r;
  if (n !== lastN || !$("#truck rect")) { let s = `<path class="cab" d="M20 138V74l26-38h62v102z"/><path class="win" d="M38 76l18-28h36v28z"/><path class="bed" d="M116 126H700v12H116z"/><path class="side" d="M224 20v106M688 20v106"/>`;
    s = s.replace("M116 126H700", "M116 126H704"); for (let i = 0; i < m; i++) { const x = 230 + Math.floor(i / r) * w, y = 126 - ((i % r) + 1) * h; s += `<rect x="${(x + 1.5).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${(h - 3).toFixed(1)}"/>`; }
    for (const x of [66, 178, 520, 578, 636]) s += `<circle class="wh" cx="${x}" cy="146" r="22"/><circle class="hb" cx="${x}" cy="146" r="8"/>`; $("#truck").innerHTML = s; lastN = n; lastF = 0; void $("#truck").getBoundingClientRect(); }
  $$("#truck rect").forEach((e, i) => { e.style.transitionDelay = i >= lastF && i < fill ? Math.min(600, (i - lastF) * 25) + "ms" : "0ms"; e.classList.toggle("on", i < fill); }); lastF = fill;
  const t = Math.ceil(q / n); $("#lt").textContent = t === 1 ? `${f(last)} із ${f(n)} штук, ${d(q * it[4])} т` : `${t} ${plural(t, "рейс", "рейси", "рейсів")}, ${d(q * it[4])} т. В останньому ${f(last)} із ${f(n)}`;
  led($("#ps"), q * it[6]);
};
const show = () => { const v = [it[1], it[2], it[3], it[7] || 0], a = cur && cur.k === g.k ? cur.v : null; const solid = a && g.k === "ring" && (!a[0] !== !v[0] || !a[3] !== !v[3]); const [nm, k] = [it[0], g.k];
  if (a && !solid && k !== "og") tween(svg, 350, (t) => paint(k, v.map((x, i) => (t === 1 ? x : a[i] + (x - a[i]) * t)), nm)); else { cancelAnimationFrame(run.get(svg)); paint(k, v, nm); } cur = { k, v };
  svg.setAttribute("aria-label", `Схема виробу ${nm}`); led($("#pp"), it[6]); $("#pw").textContent = d(it[4]) + " т"; $("#pn").textContent = f(it[5]) + " шт"; truck(); };
const fillSize = () => { const o = (x) => `<option value="${g.items.indexOf(x)}">${x[0]}</option>`; size.innerHTML = g.k === "pk" ? [1190, 1490].map((w) => `<optgroup label="Ширина ${w === 1190 ? "1,2" : "1,5"} м">${g.items.filter((x) => x[2] === w).map(o).join("")}</optgroup>`).join("") : g.items.map(o).join(""); size.value = g.items.indexOf(it); $("#cnt").textContent = `${g.items.length} ${plural(g.items.length, "варіант", "варіанти", "варіантів")}`; };
radios($("#tiles"), ".tile", (e) => { g = data.find((x) => x.k === e.dataset.k); it = g.items[g.k === "fbs" ? 1 : 0]; fillSize(); show(); });
size.addEventListener("change", () => { it = g.items[+size.value]; show(); });
const move = (n) => { size.selectedIndex = (size.selectedIndex + n + size.options.length) % size.options.length; it = g.items[+size.value]; show(); };
$("#sp").onclick = () => move(-1); $("#sn").onclick = () => move(1);
qty.addEventListener("input", truck); qty.addEventListener("change", () => { qty.value = Q(); truck(); });
$("#qm").onclick = () => { qty.value = Math.max(1, Q() - 1); truck(); }; $("#qp").onclick = () => { qty.value = Math.min(5000, Q() + 1); truck(); };
fillSize(); show();

// Order list
let bill = [["Бетон М300", 10, "м³", 5502, 0], ["ФБС 24.4.6-Т", 12, "шт", 2952, 1.3]], sample = true;
const bl = $("#bl"), note = "Без вартості доставки. Остаточну суму підтверджує завод.";
const text = () => "Замовлення для ПБІ\n" + bill.map((b, i) => `${i + 1}. ${b[0]}, ${d(b[1])} ${b[2]}, ${f(b[1] * b[3])} грн`).join("\n") + `\nРазом ${f(bill.reduce((s, b) => s + b[1] * b[3], 0))} грн з ПДВ, без доставки\nАдреса доставки: \nТелефон: `;
const draw = (fresh) => { bl.innerHTML = bill.map((b, i) => `<li class="${i === fresh ? "is-new" : ""}"><span class="bill__n"><b>${b[0]}</b><span>${d(b[1])} ${b[2]} × ${f(b[3])} грн</span></span><span class="led led--dark">${f(b[1] * b[3])}</span><button type="button" data-i="${i}" aria-label="Видалити: ${b[0]}">×</button></li>`).join("");
  const s = bill.reduce((a, b) => a + b[1] * b[3], 0), w = bill.reduce((a, b) => a + b[1] * b[4], 0); led($("#bs"), s); $("#bw").textContent = w ? `вироби ${d(w)} т` : "";
  $("#be").textContent = !bill.length ? "Поки порожньо. Додайте бетон або вироби." : sample ? "Два рядки додано для прикладу. Змініть або видаліть їх." : "Перевірте кількість і надішліть список."; $("#clr").hidden = !bill.length; $("#copy").disabled = !bill.length; $("#bn").textContent = note;
  $("#mail").href = "mailto:budindustry2009@ukr.net?subject=" + encodeURIComponent("Замовлення з сайту") + (bill.length ? "&body=" + encodeURIComponent(text().replace(/\u00a0/g, " ").replace(/\n/g, "\r\n")) : ""); };
const add = (btn, row) => { if (sample) { bill = []; sample = false; } const e = bill.findIndex((b) => b[0] === row[0]); if (e < 0) bill.push(row); else bill[e][1] = +(bill[e][1] + row[1]).toFixed(1); draw(e < 0 ? bill.length - 1 : e); const t = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = "Додано до накладної"; clearTimeout(+btn.dataset.x); btn.dataset.x = setTimeout(() => (btn.textContent = t), 1600); };
$("#addb").onclick = (e) => add(e.currentTarget, ["Бетон " + G.dataset.grade, V(), "м³", +G.dataset.p, 0]);
$("#addp").onclick = (e) => add(e.currentTarget, [it[0], Q(), "шт", it[6], it[4]]);
bl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { bill.splice(+b.dataset.i, 1); sample = false; draw(); } });
$("#clr").onclick = () => { bill = []; sample = false; draw(); };
$("#copy").onclick = async () => { const t = text(); try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } $("#bn").textContent = "Список скопійовано. Вставте його в Telegram."; };
draw();

// Marking hotspots, menu
const hot = (h) => $$("[data-h]").forEach((x) => x.classList.toggle("is-on", x.dataset.h === h));
$$("[data-h]").forEach((x) => { x.addEventListener("pointerenter", () => hot(x.dataset.h)); x.addEventListener("focus", () => hot(x.dataset.h)); x.addEventListener("click", () => hot(x.dataset.h)); }); hot("1");
const menu = $(".menu"); menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; }); addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $(".menu summary").focus(); } });
