// 큰 요청이 걸리던 낮은 문을 길에서 들어내자, 요청이 서버까지 곧장 들어간다.
export default {
  topic: "task",
  draw(kit) {
    kit.road([[-6, 1.5], [6, 1.5]], { width: 1.1 });
    kit.papers([-5.4, 0.1], [2.8, 2.8], { count: 8, color: "amber" });
    kit.road([[-2.2, 1.5], [2.6, 1.5]], { color: "white", width: 0.36, head: true });
    // 문이 서 있던 자리
    kit.custom([0.2, 0.2, 0.001], [0.1, 2.6, 2], (pen) =>
      pen.line([[0.2, 2.8, 0], [0.2, 2.8, 2], [0.2, 0.2, 2], [0.2, 0.2, 0]], "rgba(255,255,255,.6)", pen.scale * 0.08),
    );
    kit.gate([0.2, 4.8], [2.6, 2], { color: "red" });
    kit.rack([4.4, 0], [3, 3, 3.6], ["blue", "blue", "blue", "blue"]);
  },
};
