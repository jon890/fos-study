// 울타리 친 구획 안에서, 문으로 들어온 길을 고정된 창구가 받아 자주 바뀌는 작은 상자들에 나눠 준다.
export default {
  topic: "devops",
  draw(kit) {
    kit.zone([0, 0], [10, 8], 0.18);
    kit.box([0, 0], [10, 0.3, 0.7]);
    kit.box([9.7, 0.3], [0.3, 7.4, 0.7]);
    kit.box([0, 7.7], [10, 0.3, 0.7]);
    kit.box([0, 0.3], [0.3, 2.3, 0.7]);
    kit.box([0, 5.4], [0.3, 2.3, 0.7]);
    kit.gate([0, 2.6], [2.8, 2.9]);
    kit.road([[-3, 4], [4, 4]], { color: "white", width: 0.32 });
    [1.6, 4, 6.4].forEach((y) => kit.road([[4, y], [6.3, y]], { color: "white", width: 0.32 }));
    kit.box([3.6, 0.9], [1.1, 6.2, 1.7], "amber");
    kit.box([7, 0.9], [1.4, 1.4, 1.05]);
    kit.box([7, 5.7], [1.4, 1.4, 1.05]);
    kit.custom([7, 3.3], [1.4, 1.4, 0.01], (pen) => {
      const dash = (a, b) => {
        for (let part = 0; part < 4; part++) {
          const at = (ratio) => a.map((value, axis) => value + (b[axis] - value) * ratio);
          pen.line([at(part / 4 + 0.04), at(part / 4 + 0.17)], "#ffffff", pen.scale * 0.09);
        }
      };
      const [x0, x1, y0, y1, h] = [7, 8.4, 3.3, 4.7, 1.05];
      dash([x0, y1, 0], [x1, y1, 0]);
      dash([x1, y1, 0], [x1, y0, 0]);
      dash([x0, y1, h], [x1, y1, h]);
      dash([x1, y1, h], [x1, y0, h]);
      dash([x1, y0, h], [x0, y0, h]);
      dash([x0, y0, h], [x0, y1, h]);
      dash([x0, y1, 0], [x0, y1, h]);
      dash([x1, y1, 0], [x1, y1, h]);
      dash([x1, y0, 0], [x1, y0, h]);
    });
  },
};
