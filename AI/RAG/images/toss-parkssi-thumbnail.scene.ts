// 메신저에서 오간 대화를 그대로 문서로 바꿔 쌓는다.
export default {
  topic: "AI",
  draw(kit) {
    const LIGHT = "#e3decf";
    const DARK = "#5d6b80";
    const bubble = ([x, y, z], tailX, material, front, dots) =>
      kit.custom([x, y, z], [4, 0.6, 3.2], (pen) => {
        const face = y + 0.6;
        pen.box(x, y, z + 0.9, 4, 0.6, 2.3, material);
        const tail = [[x + tailX, face, z + 0.94], [x + tailX + 1, face, z + 0.94], [x + tailX + 0.2, face, z]];
        pen.painter.polygon(tail.map((point) => pen.project(point)), { fill: front, stroke: front, lineWidth: 0.6 });
        [1.1, 2, 2.9].forEach((dot) => pen.dot([x + dot, face, z + 2.05], 0.27, dots));
      });
    bubble([-5, -3, 0.6], 0.6, "ivory", LIGHT, DARK);
    bubble([-5.4, 1.6, 0.2], 2.2, "steel", DARK, LIGHT);
    kit.papers([2.4, -2.2], [3.8, 4.4], { count: 5, color: ["ivory", "ivory", "ivory", "ivory", "amber"] });
    kit.arrow([[-0.6, 0, 3], [4.2, 0, 3], [4.2, 0, 1.3]], { width: 0.36 });
  },
};
