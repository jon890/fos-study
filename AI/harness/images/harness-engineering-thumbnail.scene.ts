// 모델을 혼자 두지 않고 실행 구조가 사방에서 감싼다.
export default {
  topic: "AI",
  draw(kit) {
    const size = 5;
    const beam = 0.42;
    const far = size - beam;
    kit.box([-0.6, -0.6], [size + 1.2, size + 1.2, 0.4], "steel");
    [[0, 0], [far, 0], [0, far], [far, far]].forEach(([x, y]) => kit.box([x, y, 0.4], [beam, beam, far]));
    [0, far].forEach((offset) => {
      kit.box([0, offset, 0.4 + far], [size, beam, beam]);
      kit.box([offset, beam, 0.4 + far], [beam, size - beam * 2, beam]);
    });
    kit.box([1.4, 1.4, 0.4], [2.2, 2.2, 2.2], "amber");
  },
};
