// 가운데 레이어만 되돌아가 여러 번 실행한다. 앞쪽 레이어와 뒤쪽 레이어는 한 번씩 지나고, 끝에서 토큰 하나가 나온다.
export default {
  topic: "AI",
  draw(kit) {
    const layer = [0.5, 3, 2.5];
    kit.slabs([-4.4, 0], layer, 2);
    kit.zone([-2.2, -0.5], [4.1, 4]);
    kit.slabs([-1.65, 0], layer, 3, { gap: 0.75, color: "amber" });
    kit.slabs([2.6, 0], layer, 2);
    kit.box([4.9, 1.05], [0.9, 0.9, 0.9], "red");
    kit.arrow([[1.1, 1.5, 2.5], [1.1, 1.5, 4.2], [-1.4, 1.5, 4.2], [-1.4, 1.5, 2.6]]);
  },
};
