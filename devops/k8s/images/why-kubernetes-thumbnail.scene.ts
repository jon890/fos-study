// 사람이 서버마다 올리던 컨테이너를, 크레인 하나가 빈 노드를 골라 대신 올린다.
const container = (kit, [x, y, z], color) =>
  kit.custom([x, y, z], [1.7, 2.6, 1.2], (pen) => {
    pen.box(x, y, z, 1.7, 2.6, 1.2, color);
    for (let rib = 1; rib < 8; rib++) {
      const ribY = y + (2.6 * rib) / 8;
      pen.line([[x + 1.7, ribY, z + 0.15], [x + 1.7, ribY, z + 1.05]], "rgba(0,0,0,.28)", pen.scale * 0.05);
    }
    for (let rib = 1; rib < 5; rib++) {
      const ribX = x + (1.7 * rib) / 5;
      pen.line([[ribX, y + 2.6, z + 0.15], [ribX, y + 2.6, z + 1.05]], "rgba(0,0,0,.2)", pen.scale * 0.05);
    }
  });

export default {
  topic: "devops",
  draw(kit) {
    kit.road([[-1.2, -1], [12.2, -1]], { width: 0.2 });
    kit.road([[-1.2, 4.6], [12.2, 4.6]], { width: 0.2 });
    [-0.6, 3.4, 8.9].forEach((x) => kit.box([x, 0], [2.7, 3.6, 0.5]));
    container(kit, [-0.1, 0.5, 0.5], "ivory");
    container(kit, [-0.1, 0.5, 1.72], "ivory");
    container(kit, [3.9, 0.5, 0.5], "ivory");
    container(kit, [9.4, 0.5, 2], "amber");
    kit.custom([10.2, 1.75, 3.2], [0.1, 0.1, 1.35], (pen) =>
      pen.line([[10.25, 1.8, 3.2], [10.25, 1.8, 4.55]], "#ffffff", pen.scale * 0.12),
    );
    kit.gate([10.02, -1.2], [6, 5], { across: "x" });
  },
};
