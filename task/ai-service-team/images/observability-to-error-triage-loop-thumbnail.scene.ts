// 뒤섞인 오류를 같은 원인끼리 쌓고, 어느 더미에도 맞지 않는 하나를 따로 남긴다.
export default {
  topic: "task",
  draw(kit) {
    const size = 1;
    [
      [-5.6, 1.2, 0, "red"], [-4.4, 0.7, 0, "ivory"], [-5.4, 2.5, 0, "steel"], [-4.1, 2, 0, "red"],
      [-4.3, 3.3, 0, "ivory"], [-4.8, 1.6, 1, "steel"],
    ].forEach(([x, y, z, color]) => kit.box([x, y, z], [size, size, size], color));
    kit.road([[-2.8, 2.4], [-0.7, 2.4]], { color: "white", width: 0.36, head: true });
    [["ivory", 4], ["red", 3], ["steel", 2]].forEach(([color, count], index) => {
      const y = index * 2.3 - 0.8;
      kit.zone([1.8, y], [1.9, 1.9], 0.2);
      kit.stack([2.15, y + 0.35], [1.2, 1.2, 0.95], Array(count).fill(color));
    });
    kit.zone([5.6, 1.3], [2.4, 2.4], 0.34);
    kit.box([6.1, 1.8], [1.4, 1.4, 1.4], "amber");
  },
};
