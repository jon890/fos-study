// 클러스터는 만든 사람의 열쇠를 빌려 쓰고, 그 사람이 떠나면 열쇠가 부러진다.
export default {
  topic: "devops",
  draw(kit) {
    kit.custom([-3.9, -0.2], [3, 3, 4], (pen) => {
      const [x, y] = [-2.4, 1.3];
      pen.disk(x, y, 0, 1.4, 0.45, "ivory");
      pen.disk(x, y, 0.45, 0.95, 0.5, "ivory");
      pen.disk(x, y, 0.95, 0.65, 1.1, "ivory");
      pen.disk(x, y, 2.05, 0.95, 0.28, "ivory");
      pen.dot([x, y, 3.15], 1.05, "#b9b29f");
      pen.dot([x - 0.08, y + 0.08, 3.22], 0.93, "#fbf8ee");
    });
    const key = (at, size) => kit.box(at, size, "amber");
    key([0.4, 0], [3.4, 1, 0.8]);
    key([0.4, 1], [1, 1.4, 0.8]);
    key([2.8, 1], [1, 1.4, 0.8]);
    key([0.4, 2.4], [3.4, 1, 0.8]);
    key([3.8, 1.2], [1.4, 1, 0.8]);
    key([6.2, 2.2], [2.8, 1, 0.8]);
    key([6.7, 3.2], [0.7, 1, 0.8]);
    key([8, 3.2], [0.7, 1, 0.8]);
    [-3, 0].forEach((y) => kit.rack([9.4, y], [2.4, 2.4, 3], ["red", "red", "red"]));
  },
};
