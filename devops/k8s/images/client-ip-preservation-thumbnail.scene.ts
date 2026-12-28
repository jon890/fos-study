// 막아야 할 손님이 중간 건물을 지나며 허용된 색으로 바뀌어, 문을 그대로 통과한다.
export default {
  topic: "devops",
  draw(kit) {
    kit.road([[-3, 1.7], [11, 1.7]], { width: 0.7 });
    kit.box([-4.2, 0.8], [1.8, 1.8, 1.6], "red");
    kit.custom([0, 0], [2.8, 3.4, 3], (pen) => {
      pen.box(0, 0, 0, 2.8, 3.4, 3, "ivory");
      pen.painter.polygon(
        [[2.8, 0.6, 0], [2.8, 2.8, 0], [2.8, 2.8, 2.1], [2.8, 0.6, 2.1]].map((point) => pen.project(point)),
        { fill: "#191f27" },
      );
    });
    kit.box([4, 0.8], [1.8, 1.8, 1.6], "amber");
    kit.gate([8.2, 0.1], [3.2, 2.8], { color: "amber" });
    kit.rack([10.3, 0.4], [2.6, 2.6, 3], ["blue", "blue", "blue"]);
  },
};
