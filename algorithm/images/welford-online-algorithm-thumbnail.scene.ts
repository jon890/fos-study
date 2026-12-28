// 값은 하나씩 지나가 사라지고, 크기가 늘지 않는 상태 세 칸만 남아 갱신된다.
export default {
  topic: "etc",
  draw(kit) {
    const ghost = (x, y, size, height) =>
      kit.custom([x, y, 0.001], [size, size, height], (pen) => {
        const line = (points) => pen.line(points, "rgba(255,255,255,.55)", pen.scale * 0.05);
        const end = x + size;
        const front = y + size;
        line([[x, y, height], [end, y, height], [end, front, height], [x, front, height], [x, y, height]]);
        line([[x, front, height], [x, front, 0], [end, front, 0], [end, front, height]]);
        line([[end, front, 0], [end, y, 0], [end, y, height]]);
      });
    kit.road([[-6.4, 0.6], [9, 0.6]], { width: 0.5 });
    [[-7, 1], [-4.9, 2.1], [-2.8, 1.5]].forEach(([x, height]) => kit.box([x, 0], [1.2, 1.2, height]));
    kit.box([0, -0.7], [3.4, 2.6, 2.6], "ink");
    [0.3, 1.3, 2.3].forEach((x) => kit.box([x, 0.2, 2.6], [0.8, 0.8, 0.8], "amber"));
    ghost(4.6, 0, 1.2, 1.7);
    ghost(6.6, 0, 1.2, 1.1);
  },
};
