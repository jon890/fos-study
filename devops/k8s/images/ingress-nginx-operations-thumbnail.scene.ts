// 서버 하나를 운영하려고 서랍을 층층이 열어, 검문소와 배치와 사용량을 하나씩 손본다.
export default {
  topic: "devops",
  draw(kit) {
    const width = 4.4;
    kit.box([0, 0], [width, 3, 4.6]);
    const drawer = (level, reach) => {
      const z = 0.25 + level * 1.45;
      kit.custom([0.3, 3, z], [width - 0.6, reach, 1.1], (pen) => {
        pen.box(0.3, 3, z, width - 0.6, reach, 1.1, "ivory");
        pen.topFace(0.5, 3, width - 1, reach - 0.2, z + 1.1, "#262e38");
        pen.line([[1.6, 3 + reach, z + 0.6], [2.8, 3 + reach, z + 0.6]], "#39434f", pen.scale * 0.16);
      });
      return z + 1.1;
    };
    const bottom = drawer(0, 5.6);
    const middle = drawer(1, 3.6);
    const top = drawer(2, 1.8);
    kit.box([0.7, 6.9, bottom], [1, 1, 1]);
    kit.box([2.7, 6.9, bottom], [1, 1, 1]);
    kit.gate([0.8, 5.6, middle], [2.8, 1.5], { across: "y", closed: true });
    kit.bars([0.7, 3.6, top], [0.5, 0.9, 1.4], { size: 0.7, gap: 0.4, color: "amber" });
  },
};
