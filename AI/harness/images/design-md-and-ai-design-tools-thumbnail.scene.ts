// 색과 간격을 한곳에만 정의하고, 화면 셋이 모두 그 정의를 가져다 쓴다.
export default {
  topic: "AI",
  draw(kit) {
    [-4.8, -1.3, 2.2].forEach((x) => {
      kit.road([[-0.1, 3.2], [-0.1, 0.8], [x + 1.4, 0.8], [x + 1.4, -1]], { width: 0.3 });
      kit.custom([x, -1.6], [2.8, 0.4, 3.6], (pen) => {
        const y = -1.2;
        pen.box(x, -1.6, 0, 2.8, 0.4, 3.6, "ivory");
        pen.frontFace(x + 0.25, x + 2.55, y, 2.6, 3.3, "#f5b52d");
        pen.frontFace(x + 0.25, x + 1.25, y, 0.4, 2.3, "#5d6b80");
        pen.frontFace(x + 1.5, x + 2.55, y, 1.5, 2.3, "#5d6b80");
        pen.frontFace(x + 1.5, x + 2.55, y, 0.4, 1.2, "#5d6b80");
      });
    });
    kit.box([-2.7, 2.6], [5.2, 2.2, 0.4], "ink");
    ["amber", "steel", "ivory"].forEach((color, index) => {
      kit.box([-2.3 + index * 1.6, 3.1, 0.4], [1.2, 1.2, 0.8], color);
    });
  },
};
