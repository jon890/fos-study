// 큰 요청 하나가 문을 차례로 지나다가, 앞의 문을 다 넓힌 뒤에야 드러난 좁은 문에 걸린다.
export default {
  topic: "devops",
  draw(kit) {
    kit.road([[-3, 2], [13.6, 2]], { width: 0.7 });
    kit.gate([-1, -0.2], [4.4, 3.6]);
    kit.gate([2, -0.2], [4.4, 3.6]);
    kit.box([3.6, 0.8], [2.4, 2.4, 2.3], "amber");
    kit.gate([7.3, 0.9], [2.2, 1.8], { color: "red" });
    kit.gate([11.8, -0.2], [4.4, 3.6]);
  },
};
