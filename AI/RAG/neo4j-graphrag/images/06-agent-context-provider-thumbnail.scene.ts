// 에이전트는 저장소에 손대지 못하고, 담장의 창구로 나온 근거 묶음만 받는다.
export default {
  topic: "AI",
  draw(kit) {
    kit.road([[-3, 0], [6, 0]], { color: "white", width: 0.4 });
    kit.storage([-5.8, -2], [4, 3.4]);
    kit.box([0, -5.4], [0.8, 4.1, 2.6], "steel");
    kit.box([0, 1.3], [0.8, 4.1, 2.6], "steel");
    kit.box([0, -1.3, 1.9], [0.8, 2.6, 0.7], "steel");
    kit.box([2, -0.75], [1.5, 1.5, 1.4], "amber");
    kit.rack([5.6, -1.3], [2.6, 2.6, 3], ["blue", "off", "blue"]);
  },
};
