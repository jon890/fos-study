// 과녁을 먼저 정하고, 거기서 거꾸로 올라가며 필요한 부품을 고른다.
export default {
  topic: "AI",
  draw(kit) {
    [-3.8, 0, 3.8].forEach((y) => {
      kit.road(y === 0 ? [[2, 0], [-2.8, 0]] : [[2, 0], [-0.9, 0], [-0.9, y], [-2.8, y]], { color: "white", width: 0.32, head: true });
    });
    kit.storage([-5.8, -4.8], [2, 1.8]);
    kit.slabs([-5.6, -0.9], [0.4, 1.8, 1.7], 3, { gap: 0.3 });
    kit.stack([-5.6, 2.9], [1.8, 1.8, 0.5], ["ivory", "ivory", "ivory"]);
    kit.storage([0.6, -3], [6, 0.4], { levels: 1 });
    kit.storage([1.6, -2, 0.4], [4, 0.4], { levels: 1, color: "steel" });
    kit.storage([2.6, -1, 0.8], [2, 0.6], { levels: 1, color: "amber" });
  },
};
