// 긴 입력의 양 끝은 잘 쓰이고, 가운데에 놓인 근거는 낮게 묻힌다.
export default {
  topic: "AI",
  draw(kit) {
    [4.6, 3.1, 1.7, 0.8, 1.7, 3.1, 4.6].forEach((height, index) => {
      const at = (index - 3) * 1.12;
      const color = index === 3 ? "amber" : "ivory";
      // 그림자는 적은 높이만큼 길어진다. 끝 막대의 긴 그림자가 구도를 왼쪽으로 밀어 줄여 적는다.
      kit.custom([at, -at], [1, 1, height * 0.4], (pen) => pen.box(at, -at, 0, 1, 1, height, color));
    });
  },
};
