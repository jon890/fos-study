// 고정한 정답 묶음으로 옛 버전과 새 버전을 항목마다 견주어, 점수가 떨어진 항목을 찾아낸다.
export default {
  topic: "AI",
  draw(kit) {
    kit.papers([-6.2, -0.1], [2.6, 3.2], { count: 5, color: "amber" });
    kit.road([[-3.6, 1.5], [-1.4, 1.5]], { color: "white", width: 0.3, head: true });
    kit.zone([-0.5, -0.5], [8.7, 4]);
    [[2, 2.5], [2.6, 3], [3, 1], [1.8, 2.3]].forEach(([before, after], index) => {
      const x = index * 2.15;
      kit.box([x, 0], [1.2, 1.2, before], "steel");
      kit.box([x, 1.6], [1.2, 1.2, after]);
    });
    kit.mark([4.9, 2.2, 1.9], "cross", 0.62);
  },
};
