// 이름이 다른 표현 셋을 같은 개체 하나로 묶고, 그 개체를 다른 개체와 관계로 연결한다.
export default {
  topic: "AI",
  draw(kit) {
    [-2.6, 0, 2.6].forEach((y) => {
      kit.road([[-4.4, y], [0, 0]], { width: 0.24 });
      kit.papers([-5.6, y - 0.8], [1.9, 1.6]);
    });
    [[1.2, -4.4], [5, -1.2], [2.6, 3.8]].forEach(([x, y]) => {
      kit.road([[0, 0], [x, y]], { color: "white", width: 0.3 });
      kit.storage([x - 1, y - 1], [2, 0.9], { levels: 1 });
    });
    kit.storage([-1.6, -1.6], [3.2, 1.5], { levels: 1, color: "amber" });
  },
};
