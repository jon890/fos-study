// 사고가 한 번 날 때마다 규칙을 한 장씩 얹어, 얇던 지침이 두꺼워진다.
export default {
  topic: "AI",
  draw(kit) {
    [1, 4, 8].forEach((count, index) => kit.papers([index * 4, 0], [2.6, 3.2], { count }));
    kit.papers([8, 0, 3.2], [2.6, 3.2], { color: "amber" });
    kit.arrow([[9.3, 1.6, 6], [9.3, 1.6, 3.8]], { width: 0.34 });
  },
};
