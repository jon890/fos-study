// 요청이 밸브를 지나는 동안 얹혀 있던 헤더 한 장만 떨어져 나가고 나머지는 그대로 통과한다.
export default {
  topic: "java",
  draw(kit) {
    kit.road([[-6, 1.6], [9, 1.6]], { width: 0.4 });
    kit.stack([-6, 0.5], [2.2, 2.2, 0.62], ["ivory", "ivory", "amber", "ivory"]);
    kit.gate([0, -0.4], [4, 3.9], { color: "ink" });
    kit.stack([4.2, 0.5], [2.2, 2.2, 0.62], ["ivory", "ivory", "ivory"]);
    kit.box([-0.9, 5.7], [2.2, 2.2, 0.62], "amber");
    kit.arrow([[0.2, 3.7, 0.4], [0.2, 5.5, 0.4]]);
  },
};
