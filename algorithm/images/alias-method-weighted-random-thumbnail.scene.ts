// 높은 막대에서 넘치는 조각을 잘라 모자란 막대 위에 채우면 모든 열의 높이가 같아진다.
export default {
  topic: "etc",
  draw(kit) {
    const wire = (x, y, z, width, depth, height) =>
      kit.custom([x, y, z], [width, depth, height], (pen) => {
        const top = z + height;
        const line = (points) => pen.line(points, "#ffd664", pen.scale * 0.07);
        line([[x, y, top], [x + width, y, top], [x + width, y + depth, top], [x, y + depth, top], [x, y, top]]);
        line([[x, y + depth, z], [x, y + depth, top]]);
        line([[x + width, y + depth, z], [x + width, y + depth, top]]);
        line([[x + width, y, z], [x + width, y, top]]);
      });
    kit.box([0, 0], [2, 2, 1.3]);
    wire(0, 0, 1.3, 2, 2, 1.3);
    kit.box([4.2, 0], [2, 2, 2.6]);
    kit.box([4.2, 0, 2.6], [2, 2, 1.3], "amber");
    kit.box([8.4, 0], [2, 2, 2.6]);
    kit.arrow([[5.2, 1, 4.1], [5.2, 1, 5.2], [1, 1, 5.2], [1, 1, 2.8]]);
  },
};
