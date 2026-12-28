// 맨 위 선언 하나가 아래 선언들을 만들고, 그 선언들이 차례로 실제 서버를 만든다.
export default {
  topic: "devops",
  draw(kit) {
    kit.box([0, 0], [3, 8.6, 3.2], "steel");
    kit.box([3, 0], [3, 8.6, 1.6], "steel");
    kit.papers([0.4, 3, 3.2], [2.2, 2.6], { color: "amber", count: 2 });
    [0.5, 3.4, 6.3].forEach((y) => {
      kit.papers([3.6, y, 1.6], [1.6, 1.9]);
      kit.rack([7.4, y], [1.8, 1.8, 1.8], ["blue", "blue"]);
    });
  },
};
