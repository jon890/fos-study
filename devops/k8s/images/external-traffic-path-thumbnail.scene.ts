// 바깥에서 오는 길과 안에서만 쓰는 길을 벽으로 나누고, 문과 안내 서버를 따로 둔다.
export default {
  topic: "devops",
  draw(kit) {
    kit.zone([0, -0.6], [11, 9.4], 0.14);
    const lane = (y, color, door) => {
      kit.road([[-3.4, y + 1.5], [9, y + 1.5]], { color, width: 0.36 });
      kit.gate([0, y], [3, 3], { color: door });
      kit.rack([3.6, y + 0.5], [2, 2, 2.2], ["blue", "blue", "blue"]);
      kit.box([8, y + 0.8], [1.4, 1.4, 1.4]);
    };
    lane(0, "white", "amber");
    kit.box([1, 3.9], [10, 0.4, 1.3]);
    lane(5.2, "dim", "ivory");
  },
};
