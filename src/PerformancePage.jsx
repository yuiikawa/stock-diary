import React, { useMemo } from "react";
import "./PerformancePage.css";

const PerformancePage = ({ entries }) => {
  // 모든 날짜의 기록 평탄화
  const all = useMemo(() => {
    let arr = [];
    Object.keys(entries).forEach((date) => {
      entries[date].forEach((e) => arr.push(e));
    });
    return arr;
  }, [entries]);

  // 종목별 데이터 분석
  const stats = useMemo(() => {
    const data = {};

    all.forEach((e) => {
      if (!data[e.name]) {
        data[e.name] = {
          name: e.name,
          totalBuy: 0,
          totalSell: 0,
          qtyBuy: 0,
          qtySell: 0,
          count: 0,
        };
      }
      data[e.name].count++;

      if (e.type === "buy") {
        data[e.name].totalBuy += e.total;
        data[e.name].qtyBuy += e.qty;
      } else {
        data[e.name].totalSell += e.total;
        data[e.name].qtySell += e.qty;
      }
    });

    // 평균가, 수익률 계산
    Object.values(data).forEach((s) => {
      s.avgBuy = s.qtyBuy > 0 ? Math.round(s.totalBuy / s.qtyBuy) : 0;
      s.avgSell = s.qtySell > 0 ? Math.round(s.totalSell / s.qtySell) : 0;
      s.profit = s.totalSell - s.totalBuy;

      s.roi =
        s.totalBuy > 0 ? ((s.profit / s.totalBuy) * 100).toFixed(2) : "0.00";
    });

    return Object.values(data);
  }, [all]);

  return (
    <div className="perf-wrapper">
      <h2 className="perf-title">📊 종목별 성적 분석</h2>

      {stats.length === 0 ? (
        <div className="perf-empty">기록이 없습니다.</div>
      ) : (
        <div className="perf-list">
          {stats.map((s) => (
            <div className="perf-card" key={s.name}>
              <div className="perf-header">
                <span className="perf-name">{s.name}</span>
                <span
                  className={
                    s.roi >= 0 ? "roi positive" : "roi negative"
                  }
                >
                  {s.roi}%
                </span>
              </div>

              <div className="perf-row">
                <span>매수 평균가:</span>
                <span>{s.avgBuy.toLocaleString()}원</span>
              </div>

              <div className="perf-row">
                <span>매도 평균가:</span>
                <span>{s.avgSell.toLocaleString()}원</span>
              </div>

              <div className="perf-row">
                <span>총 매수금액:</span>
                <span>{s.totalBuy.toLocaleString()}원</span>
              </div>

              <div className="perf-row">
                <span>총 매도금액:</span>
                <span>{s.totalSell.toLocaleString()}원</span>
              </div>

              <div className="perf-row">
                <span>거래 횟수:</span>
                <span>{s.count}회</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PerformancePage;
