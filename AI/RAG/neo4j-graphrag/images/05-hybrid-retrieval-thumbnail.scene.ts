// 뜻으로 찾은 후보와 낱말로 찾은 후보를 한데 모은 다음, 거기서 관계를 따라 넓혀 간다.
export default {
  topic: "AI",
  draw(kit) {
    kit.road([[-4.4, -3], [-4.4, 0], [0, 0]], { width: 0.4 });
    kit.road([[-4.4, 3], [-4.4, 0]], { width: 0.4 });
    kit.storage([-6.6, -4.8], [3, 2.4]);
    kit.papers([-6.6, 1.6], [2.8, 3.2], { count: 6 });
    kit.road([[0, 4.2], [0, -4.2], [4.2, -4.2]], { color: "white", width: 0.32 });
    kit.road([[0, 0], [4.2, 0]], { color: "white", width: 0.32 });
    [[0, -4.2], [4.2, -4.2], [4.2, 0], [0, 4.2]].forEach(([x, y]) => kit.box([x - 0.75, y - 0.75], [1.5, 1.5, 1.3]));
    kit.storage([-1.5, -1.5], [3, 1.2], { levels: 1, color: "amber" });
  },
};
