// 구획 밖에서 부르면 닿는 서버가, 구획 안에서 부르면 닫힌 문에 막혀 닿지 않는다.
export default {
  topic: "devops",
  draw(kit) {
    kit.zone([-1, 3.6], [6.2, 5], 0.18);
    kit.road([[-1.6, 1], [5.7, 1]], { color: "amber", width: 0.44, head: true });
    kit.road([[5, 6], [8.2, 6], [8.2, 2.6]], { width: 0.36 });
    kit.road([[2, 6], [5, 6]], { color: "white", width: 0.36 });
    kit.rack([7, -0.2], [2.4, 2.4, 3.6], ["blue", "blue", "blue", "blue"]);
    kit.box([-2.6, 0.2], [1.6, 1.6, 0.9]);
    kit.rack([0, 4.9], [2.2, 2.2, 2.4], ["blue", "blue", "blue"]);
    kit.gate([5, 4.6], [2.8, 2.4], { closed: true });
  },
};
