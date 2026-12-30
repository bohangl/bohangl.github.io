(() => {
  const figure = document.querySelector(".loss-map");
  const canvas = figure.querySelector("canvas");
  const slider = figure.querySelector("input[type=range]");
  const [back, next] = figure.querySelectorAll("button");
  const status = figure.querySelector("output");
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);

  // Two parameters, with the minimum at (1, 0.05).
  function surface([x, y]) {
    const d = y + 0.55 - 0.6 * x * x;
    const q = 1 + 0.27 * (x - 1) ** 2 + 0.94 * d * d;
    return {
      loss: Math.log(q),
      dx: (0.54 * (x - 1) - 2.256 * x * d) / q,
      dy: 1.88 * d / q
    };
  }

  const start = [-1.15, 0.4];
  const gradient = [start];
  for (let i = 0; i < 15; i++) {
    const [x, y] = gradient.at(-1);
    const { dx, dy } = surface([x, y]);
    gradient.push([x - 0.54 * dx, y - 0.54 * dy]);
  }
  const explore = [start, [-0.55, 0.86], [-0.25, -0.08], [0.18, 0.68],
    [0.52, -0.13], [1.17, 0.67], [0.91, -0.02]];
  let route = gradient;

  function project([x, y]) {
    return [325 + 173 * x + 58 * y, 255 + 27 * x - 83 * y - 90 * surface([x, y]).loss];
  }

  function line(points, color, width, fill) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(...point);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  // Draw mesh strips from back to front so nearer ridges hide the far side.
  function terrain() {
    const color = ctx.createLinearGradient(0, 20, 0, 330);
    color.addColorStop(0, "#e6ae46");
    color.addColorStop(0.42, "#fae6b4");
    color.addColorStop(0.7, "#faf3db");
    color.addColorStop(1, "#8ecabe");
    const row = y => Array.from({ length: 73 }, (_, i) =>
      project([(i / 36 - 1) * 1.45, y]));
    let previous = row(1.15);
    for (let j = 1; j <= 24; j++) {
      const current = row(1.15 - j * 2.3 / 24);
      line(previous.concat([...current].reverse()), "#63533670", 0.6, color);
      for (let i = 0; i < current.length; i += 2)
        line([previous[i], current[i]], "#63533673", 0.75);
      previous = current;
    }
  }

  function marker([x, y], size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }

  function draw() {
    const step = Number(slider.value);
    ctx.clearRect(0, 0, 650, 360);
    ctx.lineJoin = "miter";
    ctx.lineCap = "butt";
    terrain();
    const accepted = [project(start)];
    let current = surface(start).loss;
    let message = "Same starting weights.";
    for (const candidate of route.slice(1, step + 1)) {
      const { loss } = surface(candidate);
      const [x, y] = project(candidate);
      if (loss < current) {
        current = loss;
        accepted.push([x, y]);
        message = route === gradient ? "Moved downhill." : "Lower loss. Keep this edit.";
      } else {
        ctx.setLineDash([6, 5]);
        line([accepted.at(-1), [x, y]], "#963d28", 1.65);
        ctx.setLineDash([]);
        for (const k of [-5, 5])
          line([[x - 5, y - k], [x + 5, y + k]], "#922e19", 2.25);
        message = "Tried " + loss.toFixed(3) + ". Reverted.";
      }
    }
    const ink = route === gradient ? "#234976" : "#005a4e";
    line(accepted, "#fffdf5ba", 3.8);
    line(accepted, ink, 2.15);
    for (const p of accepted) marker(p, 4.4, ink);
    marker(accepted[0], 8, "#26251d");
    marker(accepted.at(-1), 11, ink);
    marker(accepted.at(-1), 6, "#fffdf5");
    const [x, y] = project([1, 0.05]);
    line([[x, y], [x, y - 38]], "#272720", 1.6);
    line([[x, y - 38], [x + 23, y - 30], [x, y - 22]], "#272720", 1.4, "#efb949");
    line([[x - 5, y], [x + 5, y]], "#272720", 1.6);
    back.disabled = step === 0;
    next.disabled = step === route.length - 1;
    status.textContent = 'Step ' + step + ' of ' + slider.max + '  ·  Loss ' + current.toFixed(3) + '  ·  ' + message;
  }
  function selectRoute() {
    route = figure.querySelector(":checked").value === "gradient" ? gradient : explore;
    slider.max = route.length - 1;
    slider.value = slider.max;
    draw();
  }
  for (const input of figure.querySelectorAll("input[type=radio]"))
    input.addEventListener("change", selectRoute);
  slider.addEventListener("input", draw);
  back.addEventListener("click", () => { slider.stepDown(); draw(); });
  next.addEventListener("click", () => { slider.stepUp(); draw(); });
  selectRoute();
  figure.hidden = false;
})();
