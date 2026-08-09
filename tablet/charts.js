/* Offline SVG charts — no CDN */
(function () {
  function el(tag, attrs, kids) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    (kids || []).forEach((c) => n.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return n;
  }

  function barChart(container, series, opts) {
    opts = opts || {};
    const w = opts.width || container.clientWidth || 320;
    const h = opts.height || 160;
    const max = Math.max(opts.max || 0, ...series.map((s) => Number(s.value) || 0), 1);
    const pad = 28;
    const chartW = w - pad * 2;
    const chartH = h - pad * 1.6;
    const bw = chartW / Math.max(series.length, 1);
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: String(h), class: "chart-svg" });
    svg.appendChild(el("line", { x1: pad, y1: h - pad, x2: w - pad / 2, y2: h - pad, stroke: "#cfc6b6", "stroke-width": "1" }));
    series.forEach((s, i) => {
      const v = Number(s.value);
      const has = s.value != null && !Number.isNaN(v);
      const bh = has ? (v / max) * chartH : 0;
      const x = pad + i * bw + bw * 0.18;
      const y = h - pad - bh;
      svg.appendChild(
        el("rect", {
          x: String(x),
          y: String(y),
          width: String(bw * 0.64),
          height: String(Math.max(bh, has ? 2 : 0)),
          rx: "4",
          fill: opts.color || "#146048",
          opacity: has ? "0.9" : "0.15",
        })
      );
      if (i % Math.ceil(series.length / 6) === 0 || i === series.length - 1) {
        svg.appendChild(
          el("text", { x: String(x + bw * 0.3), y: String(h - 8), "text-anchor": "middle", "font-size": "9", fill: "#5a6b62" }, [s.label || ""])
        );
      }
    });
    container.innerHTML = "";
    container.appendChild(svg);
  }

  function lineChart(container, series, opts) {
    opts = opts || {};
    const w = opts.width || container.clientWidth || 320;
    const h = opts.height || 160;
    const max = Math.max(opts.max || 0, ...series.map((s) => Number(s.value) || 0), 1);
    const pad = 28;
    const chartW = w - pad * 2;
    const chartH = h - pad * 1.6;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: String(h), class: "chart-svg" });
    svg.appendChild(el("line", { x1: pad, y1: h - pad, x2: w - pad / 2, y2: h - pad, stroke: "#cfc6b6", "stroke-width": "1" }));
    const pts = series
      .map((s, i) => {
        if (s.value == null) return null;
        const x = pad + (i / Math.max(series.length - 1, 1)) * chartW;
        const y = h - pad - (Number(s.value) / max) * chartH;
        return x + "," + y;
      })
      .filter(Boolean);
    if (pts.length > 1) {
      svg.appendChild(el("polyline", { points: pts.join(" "), fill: "none", stroke: opts.color || "#0b3d2e", "stroke-width": "2.5", "stroke-linejoin": "round" }));
    }
    series.forEach((s, i) => {
      if (s.value == null) return;
      const x = pad + (i / Math.max(series.length - 1, 1)) * chartW;
      const y = h - pad - (Number(s.value) / max) * chartH;
      svg.appendChild(el("circle", { cx: String(x), cy: String(y), r: "3.5", fill: opts.color || "#0b3d2e" }));
    });
    container.innerHTML = "";
    container.appendChild(svg);
  }

  function donutChart(container, parts, opts) {
    opts = opts || {};
    const size = opts.size || 140;
    const total = Object.values(parts).reduce((a, b) => a + Number(b || 0), 0) || 1;
    const colors = opts.colors || ["#8b1e1e", "#b45309", "#9a6b00", "#146048", "#5a6b62"];
    const svg = el("svg", { viewBox: "0 0 42 42", width: String(size), height: String(size), class: "chart-svg donut" });
    svg.appendChild(el("circle", { cx: "21", cy: "21", r: "15.5", fill: "none", stroke: "#e7efe9", "stroke-width": "5" }));
    let offset = 0;
    const keys = Object.keys(parts);
    keys.forEach((k, i) => {
      const val = Number(parts[k] || 0);
      const len = (val / total) * 100;
      const c = el("circle", {
        cx: "21",
        cy: "21",
        r: "15.5",
        fill: "none",
        stroke: colors[i % colors.length],
        "stroke-width": "5",
        "stroke-dasharray": len + " " + (100 - len),
        "stroke-dashoffset": String(25 - offset),
      });
      svg.appendChild(c);
      offset += len;
    });
    container.innerHTML = "";
    container.appendChild(svg);
    const legend = document.createElement("div");
    legend.className = "chart-legend";
    keys.forEach((k, i) => {
      const row = document.createElement("div");
      row.innerHTML = '<span class="swatch" style="background:' + colors[i % colors.length] + '"></span> ' + k + ": <strong>" + (parts[k] || 0) + "</strong>";
      legend.appendChild(row);
    });
    container.appendChild(legend);
  }

  window.StoreCharts = { barChart, lineChart, donutChart };
})();
