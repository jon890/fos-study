// 문장은 길이가 같은 숫자 줄이 되고, 뜻이 비슷한 두 문장은 줄의 모양도 닮는다.
export default {
  topic: "AI",
  draw(kit) {
    const rows = [
      { y: -3.4, color: "steel", heights: [0.4, 1.9, 0.5, 1.7, 0.3] },
      { y: 0, color: "ivory", heights: [1.9, 0.9, 1.5, 0.3, 1.7] },
      { y: 3.4, color: "amber", heights: [1.8, 0.8, 1.6, 0.3, 1.6] },
    ];
    for (const { y, color, heights } of rows) {
      kit.papers([-4.6, y - 0.5], [1.9, 2.2]);
      kit.road([[-2.7, y + 0.6], [-1.4, y + 0.6]], { width: 0.24, head: true });
      kit.bars([-0.6, y], heights, { size: 1.2, gap: 0.3, color });
    }
  },
};
