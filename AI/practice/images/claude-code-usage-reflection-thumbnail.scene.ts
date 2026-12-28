// 곧장 가는 길을 알려 줬는데도 다른 길로 벗어나 막다른 곳에서 멈춘다.
export default {
  topic: "AI",
  draw(kit) {
    kit.road([[-3.6, 0], [6, 0]], { width: 0.7 });
    kit.road([[-0.6, 0], [-0.6, 4.4], [2.6, 4.4]], { color: "white", width: 0.34, head: true });
    kit.road([[-3.6, 0], [-0.6, 0]], { color: "white", width: 0.34 });
    kit.rack([-6, -1.1], [2.2, 2.2, 2.6], ["blue", "blue", "blue"]);
    kit.box([5, -1.3], [2.6, 2.6, 0.5]);
    kit.box([5.6, -0.7, 0.5], [1.4, 1.4, 1.4], "amber");
    kit.box([4.1, 3.2], [0.7, 2.4, 1.6], "ink");
    kit.mark([4.4, 4.4, 2.6], "cross", 0.8);
  },
};
