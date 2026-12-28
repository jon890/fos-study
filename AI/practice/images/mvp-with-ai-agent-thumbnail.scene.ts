// 충분히 다듬은 문서 더미를 바닥 삼아 여덟 단계를 한 칸씩 쌓아 제품을 완성한다.
export default {
  topic: "AI",
  draw(kit) {
    kit.papers([-1.6, -1], [7.2, 5.2], { count: 6 });
    const size = 1.6;
    const base = 1.45;
    [0, 1, 2, 3, 4, 5, 6].forEach((index) => {
      const x = (index % 2) * (size + 0.08);
      const y = (Math.floor(index / 2) % 2) * (size + 0.08);
      const z = base + Math.floor(index / 4) * (size + 0.08);
      kit.box([x + 0.6, y, z], [size, size, size], "steel");
    });
    kit.box([2.28, 1.68, 3.13], [size, size, size], "amber");
  },
};
