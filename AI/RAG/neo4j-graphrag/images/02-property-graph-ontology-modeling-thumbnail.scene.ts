// 질문의 길에 놓인 것만 남겨 잇고, 모두 원문이라는 바닥 위에 세운다.
export default {
  topic: "AI",
  draw(kit) {
    kit.box([-4.6, -4.2], [9.2, 8.4, 0.6]);
    const link = (x, y, width, depth) => kit.box([x, y, 0.6], [width, depth, 0.12], "ink");
    link(-2.6, -1.95, 5.6, 0.3);
    link(0.05, -1.65, 0.3, 4.1);
    link(0.05, 2.45, 2.95, 0.3);
    [[-2.6, -1.8], [0.2, -1.8], [3, -1.8], [0.2, 2.6], [3, 2.6]].forEach(([x, y], index) =>
      kit.storage([x - 0.85, y - 0.85, 0.72], [1.7, 0.8], { levels: 1, color: index === 4 ? "amber" : "steel" }));
    kit.storage([6.2, -3.6], [1.7, 0.8], { levels: 1, color: "steel" });
    kit.storage([6.4, 0.4], [1.7, 0.8], { levels: 1, color: "steel" });
  },
};
