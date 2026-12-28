// 넷이 한 줄로 일을 넘긴다. 둘째가 실행 전에 계획을 검토해 틀린 계획을 첫째에게 돌려보낸다.
const TONE = { ivory: ["#fbf8ee", "#d3cdba"], amber: ["#ffd664", "#dc9c1c"] };

export default {
  topic: "AI",
  draw(kit) {
    kit.box([-5.6, 0.6], [11.4, 1.9, 0.6], "steel");
    [-4.4, -1.6, 1.2, 4].forEach((x, index) => {
      const color = index === 1 ? "amber" : "ivory";
      kit.custom([x - 0.75, -1.6], [1.5, 1.5, 3.4], (pen) => {
        pen.disk(x, -0.85, 0, 0.75, 1.9, color);
        pen.dot([x, -0.85, 2.75], 0.78, TONE[color][1]);
        pen.dot([x - 0.08, -0.77, 2.85], 0.66, TONE[color][0]);
      });
      kit.papers([x - 0.6, 0.85, 0.6], [1.2, 1.4]);
    });
    kit.arrow([[-1.6, -0.85, 3.9], [-1.6, -0.85, 5.2], [-4.4, -0.85, 5.2], [-4.4, -0.85, 3.8]]);
  },
};
