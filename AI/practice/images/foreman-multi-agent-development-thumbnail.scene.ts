// 작업반장 하나가 일을 세 줄로 나눠 맡기고, 끝난 결과를 한곳에 차례로 합친다.
export default {
  topic: "AI",
  draw(kit) {
    kit.rack([-5.8, 2.4], [2, 2, 3.2], ["amber", "off", "amber", "amber"], "red");
    [0, 2.8, 5.6].forEach((y) => {
      const middle = y + 0.6;
      kit.road([[-3.8, 3.4], [-2.8, 3.4], [-2.8, middle], [4.4, middle], [4.4, 3.4], [6, 3.4]], { width: 0.3 });
      kit.rack([-0.8, y], [1.3, 1.3, 1.5], ["blue", "blue", "blue"]);
      kit.box([1.7, y + 0.1], [1.1, 1.1, 0.8]);
    });
    kit.stack([5.6, 2.3], [2.2, 2.2, 0.75], ["ivory", "ivory", "amber"]);
  },
};
