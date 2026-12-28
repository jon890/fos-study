// 목표를 그린 도면과 실제 상태를 끝없이 견주며, 비어 있는 한 칸을 채운다.
const onRing = (degree) => {
  const angle = (degree * Math.PI) / 180;
  return [Math.cos(angle) * 4.3, Math.sin(angle) * 4.3];
};
// 화살촉이 휘지 않게 마지막 한 토막은 길게 둔다.
const arc = (from, to) => [...Array.from({ length: 25 }, (_, index) => onRing(from + ((to - 22 - from) * index) / 24)), onRing(to)];
const slots = [[0.45, 0.45], [2.05, 0.45], [0.45, 2.05], [2.05, 2.05]];

export default {
  topic: "devops",
  draw(kit) {
    kit.road(arc(184, 256), { color: "white", width: 0.5, head: true });
    kit.road(arc(12, 86), { color: "white", width: 0.5, head: true });

    const [planX, planY] = [-4.3, 0.6];
    kit.custom([planX, planY], [3.7, 3.7, 0.3], (pen) => {
      pen.box(planX, planY, 0, 3.7, 3.7, 0.3, "ivory");
      slots.forEach(([x, y]) => {
        const [left, back] = [planX + x, planY + y];
        pen.outline(
          [[left, back, 0.3], [left + 1.2, back, 0.3], [left + 1.2, back + 1.2, 0.3], [left, back + 1.2, 0.3]],
          "#39434f",
          pen.scale * 0.11,
        );
      });
    });

    const [liveX, liveY] = [0.6, -4.3];
    kit.box([liveX, liveY], [3.7, 3.7, 0.3]);
    slots.forEach(([x, y], index) =>
      kit.box([liveX + x, liveY + y, 0.3], [1.2, 1.2, 1.4], index === 3 ? "amber" : "ivory"),
    );
  },
};
