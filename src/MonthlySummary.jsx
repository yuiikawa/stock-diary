import React from "react";
import "./MonthlySummary.css";

const MonthlySummary = ({ entries, currentMonth }) => {
  if (!entries) return null;

  const y = currentMonth.getFullYear();
  const m = currentMonth.getMonth() + 1;
  const monthKey = `${y}-${String(m).padStart(2, "0")}`;

  // 이번 달 데이터만 필터링
  const monthly = [];
  Object.keys(entries).forEach((dateKey) => {
    if (dateKey.startsWith(monthKey)) {
      entries[dateKey].forEach((e) => monthly.push(e));
    }
  });

  // 합계 계산
  const totalBuy = monthly
    .filter((e) => e.type === "buy")
    .reduce((a, c) => a + c.total, 0);

  const totalSell = monthly
    .filter((e) => e.type === "sell")
    .reduce((a, c) => a + c.total, 0);

  const profit = totalSell - totalBuy;

  // 종목별 집계
  const stockCount = {};
  monthly.forEach((e) => {
    if (!stockCount[e.name]) stockCount[e.name] = 0;
    stockCount[e.name]++;
  });

  const topStocks = Object.entries(stockCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // 감정 통계
  const moodCount = {};
  monthly.forEach((e) => {
    if (!moodCount[e.mood]) moodCount[e.mood] = 0;
    moodCount[e.mood]++;
  });

  const MOODS = {
    happy: "🥰",
    neutral: "😐",
    sad: "😭",
    angry: "😡",
    excited: "🤩"
  };

  return (
    <div className="summary-wrapper">
      <h2 className="summary-title">{y}년 {m}월 요약</h2>

      <div className="summary-card profit-card">
        <div className="label">이번 달 순손익</div>
        <div className={`profit-number ${profit >= 0 ? "positive" : "negative"}`}>
          {profit.toLocaleString()}원
        </div>
      </div>

      <div className="summary-row">
        <div className="summary-small-card">
          <div className="label">총 매수</div>
          <div className="number red">{totalBuy.toLocaleString()}원</div>
        </div>
        <div className="summary-small-card">
          <div className="label">총 매도</div>
          <div className="number blue">{totalSell.toLocaleString()}원</div>
        </div>
      </div>

      <div className="summary-section">
        <h3>📌 TOP 거래 종목</h3>
        {topStocks.length === 0 ? (
          <div className="empty">거래 내역 없음</div>
        ) : (
          topStocks.map(([name, count]) => (
            <div key={name} className="item-row">
              <span className="stock-name">{name}</span>
              <span className="count">{count}회</span>
            </div>
          ))
        )}
      </div>

      <div className="summary-section">
        <h3>😊 감정 빈도</h3>
        {Object.keys(moodCount).length === 0 ? (
          <div className="empty">기록 없음</div>
        ) : (
          Object.keys(moodCount).map((m) => (
            <div key={m} className="item-row">
              <span className="mood-icon">{MOODS[m]}</span>
              <span className="count">{moodCount[m]}회</span>
            </div>
          ))
        )}
      </div>

      <div className="footer-space"></div>
    </div>
  );
};

export default MonthlySummary;
