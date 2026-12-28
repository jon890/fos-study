// 저장소에 들어가기 바로 앞의 검문소가, 규칙에 어긋난 상자를 저장하지 않고 돌려보낸다.
export default {
  topic: "devops",
  draw(kit) {
    kit.road([[2, 11.4], [2, 2]], { width: 0.7 });
    kit.storage([0, 0], [4, 3.4]);
    kit.gate([-0.1, 5.4], [4.2, 3.2], { across: "y", color: "amber" });
    kit.box([1.1, 8.8], [1.8, 1.8, 1.5]);
    kit.box([6.6, 6.2], [1.8, 1.8, 1.5], "red");
    kit.arrow([[2, 7.1, 0.3], [5.35, 7.1, 0.3]], { width: 0.34 });
  },
};
