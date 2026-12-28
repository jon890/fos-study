// 한 층씩 뺀 네 구성을 나란히 세워, 관계 층이 정말 보탬이 되는지 견준다.
export default {
  topic: "AI",
  draw(kit) {
    const layers = ["steel", "ivory", "amber", "ivory"];
    [1, 2, 3, 4].forEach((count, index) => {
      const at = index * 2.6;
      kit.stack([at, -at], [2.4, 2.4, 1.3], layers.slice(0, count));
    });
  },
};
