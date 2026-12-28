// 마지막 토큰이 앞의 토큰을 서로 다른 비중으로 돌아보고, 다음에 올 토큰의 확률 막대를 만든다.
export default {
  topic: "AI",
  draw(kit) {
    [-6, -3.8, -1.6, 0.6].forEach((x) => kit.box([x, -0.6], [1.3, 1.3, 1.3]));
    kit.road([[1.9, 0], [3.6, 0]], { width: 0.34 });
    [[-5.35, 1.76, 4.7, 0.18], [-3.15, 1.25, 3.7, 0.3], [-0.95, 0.74, 2.7, 0.18]].forEach(([x, from, top, width]) => {
      kit.arrow([[from, 0, 1.3], [from, 0, top], [x, 0, top], [x, 0, 1.4]], { width });
    });
    [1.4, 3.6, 0.9, 1.8].forEach((height, index) => {
      kit.box([3.6, -5 + index * 1.55], [1.2, 1.2, height], index === 1 ? "amber" : "steel");
    });
  },
};
