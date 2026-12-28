// 혼자 쓰는 작은 저장소와, 담장을 두르고 사본까지 둔 운영 저장소를 나눈다.
export default {
  topic: "AI",
  draw(kit) {
    kit.zone([-5.8, -1.9], [3.8, 3.8]);
    kit.storage([-4.9, -1], [2, 1.5], { levels: 2 });
    kit.zone([0, -4], [9, 8], 0.24);
    const wall = (at, [width, depth]) => kit.box(at, [width, depth, 1], "steel");
    wall([0, -4], [9, 0.4]);
    wall([0, -3.6], [0.4, 2.4]);
    wall([0, 1.2], [0.4, 2.4]);
    wall([0, 3.6], [9, 0.4]);
    wall([8.6, -3.6], [0.4, 7.2]);
    kit.storage([1.2, -1.8], [3.4, 3], { levels: 3, color: ["ivory", "ivory", "amber"] });
    kit.storage([5.8, -2.8], [2, 2]);
    kit.storage([5.4, 0.8], [2, 2]);
  },
};
