// 그림을 조각으로 잘라, 글에서 나온 토큰과 같은 크기로 같은 줄에 세운다.
const SIZE = 1.7;
const STEP = 1.86;
/** 조각마다 보이는 산의 모양. 조각 안의 비율(가로, 세로)이고 아래 줄부터 적는다. */
const FULL = [[0, 0], [1, 0], [1, 1], [0, 1]];
const HILLS = [
  [FULL, FULL, FULL],
  [[[0, 0], [1, 0], [1, 0.7]], [[0, 0], [1, 0], [1, 0.35], [0.35, 0.98], [0, 0.72]], [[0, 0], [1, 0], [1, 0.75], [0, 0.35]]],
];

export default {
  topic: "AI",
  draw(kit) {
    const [left, back] = [-5.2, 1.6];
    const front = back + 0.4;
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        const [x, z] = [left + column * STEP, row * STEP];
        kit.custom([x, back, z], [SIZE, 0.4, SIZE], (pen) => {
          pen.box(x, back, z, SIZE, 0.4, SIZE, "amber");
          const paint = (points, fill) => pen.painter.polygon(points, { fill });
          const at = ([u, v]) => pen.project([x + u * SIZE, front, z + v * SIZE]);
          if (row < 2) paint(HILLS[row][column].map(at), "#5d6b80");
          if (row === 2 && column === 2) {
            paint(Array.from({ length: 32 }, (_, step) => {
              const angle = (step * Math.PI) / 16;
              return at([0.45 + Math.cos(angle) * 0.3, 0.5 + Math.sin(angle) * 0.3]);
            }), "#fbf8ee");
          }
        });
      }
    }
    ["ivory", "ivory", "amber", "amber", "amber", "ivory"].forEach((color, index) => {
      kit.box([-3 + index * 1.9, -3.6], [1.5, 1.5, 1.5], color);
    });
    kit.road([[1.3, 1.8], [3.45, 1.8], [3.45, -1.8]], { color: "white", width: 0.36, head: true });
  },
};
