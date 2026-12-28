// 모델은 호출을 제안만 한다. 검사를 통과한 호출만 도구에 닿고, 나머지는 닫힌 문 앞에서 멈춘다.
const gear = (cx, cy, radius, height) => (pen) => {
  const teeth = 8;
  const outline = Array.from({ length: teeth * 4 }, (_, index) => {
    const angle = ((index - 0.5) * Math.PI) / (teeth * 2);
    const reach = index % 4 < 2 ? radius : radius * 0.76;
    return [cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach];
  });
  const paint = (points, fill) =>
    pen.painter.polygon(points.map((point) => pen.project(point)), { fill, stroke: fill, lineWidth: 0.6 });
  outline
    .map(([x, y], index) => [[x, y], outline[(index + 1) % outline.length]])
    .sort(([a, b], [c, d]) => a[0] + a[1] + b[0] + b[1] - (c[0] + c[1] + d[0] + d[1]))
    .forEach(([a, b]) => {
      const facesFront = a[0] - b[0] > b[1] - a[1];
      paint([[...a, 0], [...b, 0], [...b, height], [...a, height]], facesFront ? "#e3decf" : "#b9b29f");
    });
  paint(outline.map((point) => [...point, height]), "#fbf8ee");
  pen.disk(cx, cy, height, radius * 0.34, 0.01, "ink");
};

export default {
  topic: "AI",
  draw(kit) {
    kit.road([[-5, 0], [-4, 0], [-4, -1.9], [5, -1.9]], { width: 0.4 });
    kit.road([[-5, 0], [-4, 0], [-4, 1.9], [0, 1.9]], { width: 0.4 });
    kit.rack([-7.4, -1.2], [2.4, 2.4, 3.2], ["blue", "blue", "blue"]);
    kit.gate([0, -3.4], [3, 3], { color: "steel" });
    kit.gate([0, 0.4], [3, 3], { color: "steel", closed: true });
    kit.box([1.7, -2.5], [1.2, 1.2, 1.2], "amber");
    kit.box([-3, 1.3], [1.2, 1.2, 1.2]);
    kit.custom([4.5, -3.2], [2.6, 2.6, 1], gear(5.8, -1.9, 1.8, 1));
  },
};
