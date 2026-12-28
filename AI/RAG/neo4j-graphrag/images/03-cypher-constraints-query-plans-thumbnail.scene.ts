// 전체를 훑지 않고 시작점 하나를 바로 짚은 뒤, 거기서 이어진 칸만 따라간다.
export default {
  topic: "AI",
  draw(kit) {
    const visited = { "1,2": "amber", "2,2": "ivory", "3,2": "ivory", "3,3": "ivory", "4,3": "ivory" };
    for (let column = 0; column < 6; column++) {
      for (let row = 0; row < 5; row++) {
        const color = visited[`${column},${row}`];
        kit.box([column * 1.5, row * 1.5], [1.2, 1.2, color ? 1 : 0.35], color ?? "steel");
      }
    }
    kit.arrow([[2.1, 3.6, 4], [2.1, 3.6, 1.1]], { width: 0.36 });
  },
};
