// 문서 저장소에서 질문에 맞는 같은 크기의 조각 넷만 골라 모델에 넘긴다.
export default {
  topic: "AI",
  draw(kit) {
    kit.zone([-6.8, -2.6], [16.2, 5.2]);
    kit.road([[-3, 0], [6.8, 0]], { width: 0.36 });
    kit.storage([-6.4, -1.8], [3.6, 3], { levels: 4 });
    [-2.2, -0.4, 1.4, 3.2].forEach((x) => kit.box([x, -0.65], [1.3, 1.3, 1.2], "amber"));
    kit.rack([6.4, -1.2], [2.4, 2.4, 2.8], ["blue", "blue", "off", "blue"]);
  },
};
