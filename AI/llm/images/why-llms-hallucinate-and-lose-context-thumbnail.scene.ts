// 받쳐 줄 근거가 끊겨도 다음 토큰은 계속 이어 붙는다.
export default {
  topic: "AI",
  draw(kit) {
    for (let index = 0; index < 6; index++) {
      const x = -5 + index * 1.75;
      if (index < 3) kit.box([x + 0.35, 0.35], [0.9, 0.9, 2.4], "steel");
      else kit.zone([x + 0.35, 0.35], [0.9, 0.9], 0.22);
      kit.box([x, 0, 2.4], [1.6, 1.6, 1.3], index === 5 ? "amber" : "ivory");
    }
  },
};
