// 에이전트 하나를 권한 문, 기억 저장소, 비용 예산, 감사 기록이 네 방향에서 묶어 운영 시스템으로 만든다.
export default {
  topic: "AI",
  draw(kit) {
    kit.road([[-5, 0], [4.8, 0]], { width: 0.4 });
    kit.road([[0, -4.4], [0, 4.8]], { width: 0.4 });
    kit.rack([-1.2, -1.2], [2.4, 2.4, 3.4], ["blue", "blue", "off", "blue"], "amber");
    kit.storage([-6.3, -1.3], [2.6, 2.2], { levels: 3 });
    kit.gate([-1.5, -4.8], [3, 2.8], { across: "y", closed: true });
    kit.bars([3.6, -0.6], [2.4, 1.6, 0.9], { size: 0.9, gap: 0.2, color: "steel" });
    kit.papers([-1.3, 3.4], [2.6, 2.8], { count: 3 });
  },
};
