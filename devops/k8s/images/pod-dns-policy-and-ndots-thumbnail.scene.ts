// 바로 옆 서버의 이름을 몰라, 구획 밖으로 한 바퀴 돌아 바깥 문으로 다시 들어온다.
export default {
  topic: "devops",
  draw(kit) {
    kit.zone([-0.8, -0.8], [10.4, 4.2], 0.18);
    kit.road([[2, 1], [7, 1]], { width: 0.3 });
    kit.road([[1.2, 2], [1.2, 7], [7.6, 7], [7.6, 2.6]], { color: "amber", width: 0.42, head: true });
    kit.rack([0, 0], [2.4, 2.4, 2.8], ["blue", "blue", "blue"]);
    kit.box([4.2, 0.2], [0.4, 1.9, 1.3], "red");
    kit.rack([6.4, 0], [2.4, 2.4, 2.8], ["blue", "blue", "blue"]);
    kit.gate([4.9, 5.6], [2.8, 2.6]);
  },
};
