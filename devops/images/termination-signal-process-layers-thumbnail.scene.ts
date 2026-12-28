// 종료 신호가 앞의 문은 지나지만 런처에서 멈춰, 안쪽 프로세스는 신호를 받지 못하고 계속 돈다.
export default {
  topic: "devops",
  draw(kit) {
    kit.road([[-5.6, 1.6], [7, 1.6]], { width: 0.34 });
    kit.road([[-5.6, 1.6], [1.4, 1.6]], { color: "white", width: 0.34, head: true });
    kit.box([-7, 0.8], [1.6, 1.6, 1.6]);
    kit.gate([-2.6, 0], [3.2, 2.9]);
    kit.gate([3.1, 0], [3.2, 2.9], { closed: true });
    kit.mark([3.6, 1.6, 1.4], "stop", 0.7);
    kit.rack([7, 0.4], [2.4, 2.4, 2.9], ["amber", "amber", "amber"], "amber");
  },
};
