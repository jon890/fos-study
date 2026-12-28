// 어느 에이전트가 와도 같은 지침서 한 장을 읽는다. 항상 할 일, 물어볼 일, 하면 안 되는 일이 줄마다 나뉘어 있다.
export default {
  topic: "AI",
  draw(kit) {
    kit.rack([-3.4, -5], [2, 2, 2.8], ["blue", "blue", "blue"]);
    kit.rack([0.6, -5], [2, 2, 2.8], ["amber", "amber", "amber"], "steel");
    kit.box([-3.4, -2.2], [6, 6.6, 0.3]);
    ["amber", "steel", "red"].forEach((color, row) => {
      const y = -1.5 + row * 2;
      kit.box([-2.7, y, 0.3], [1.2, 1.2, 0.35], color);
      kit.box([-0.8, y + 0.15, 0.3], [2.7, 0.28, 0.06], "steel");
      kit.box([-0.8, y + 0.75, 0.3], [1.8, 0.28, 0.06], "steel");
    });
  },
};
