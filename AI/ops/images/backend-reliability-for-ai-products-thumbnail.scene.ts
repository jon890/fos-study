// 응답이 실패하면 오류로 끝내지 않고 한 단씩 낮은 대안으로 내려가 멈춘다.
export default {
  topic: "AI",
  draw(kit) {
    const step = 3;
    [3.3, 2.4, 1.5, 0.6].forEach((height, index) =>
      kit.box([index * step, 0], [step, 3, height], index === 3 ? "amber" : "ivory"),
    );
    [3.3, 2.4, 1.5].forEach((height, index) => {
      const from = index * step + 1.8;
      const to = (index + 1) * step + 0.9;
      kit.arrow([[from, 1.5, height + 0.1], [from, 1.5, height + 1], [to, 1.5, height + 1], [to, 1.5, height - 0.8]]);
    });
    kit.mark([0.7, 1.5, 4.2], "cross", 0.6);
  },
};
