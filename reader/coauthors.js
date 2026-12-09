const timeline = document.querySelector(".timeline");
const track = document.querySelector(".timeline-track");
const pins = [...track.querySelectorAll(".milestone-pin")];
const endpoint = track.querySelector(".timeline-end-pin");
pins.forEach((pin, index) => {
  pin.closest(".question-row").classList.toggle("alt", index % 2 === 1);
});
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
const path = document.createElementNS(svg.namespaceURI, "path");
svg.classList.add("timeline-wire");
svg.setAttribute("aria-hidden", "true");
svg.append(path);
track.prepend(svg);
timeline.classList.add("wired");

function drawTimeline() {
  const bounds = track.getBoundingClientRect();
  const points = [...pins, endpoint].map(pin => {
    const box = pin.getBoundingClientRect();
    return { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top };
  });
  if (!points.length) return;
  const [first, ...rest] = points;
  let wire = `M ${first.x} ${first.y}`;
  let prior = first;
  for (const point of rest) {
    if (point.x === prior.x) {
      wire += ` V ${point.y}`;
      prior = point;
      continue;
    }
    const radius = Math.min(12, (point.y - prior.y) / 5);
    const turn = point.y - 2 * radius;
    const direction = Math.sign(point.x - prior.x);
    wire += ` V ${turn - radius} Q ${prior.x} ${turn} ${prior.x + direction * radius} ${turn}`;
    wire += ` H ${point.x - direction * radius} Q ${point.x} ${turn} ${point.x} ${turn + radius} V ${point.y}`;
    prior = point;
  }
  path.setAttribute("d", wire);
}

new ResizeObserver(drawTimeline).observe(track);
drawTimeline();
