import React, { useState, useEffect } from "react";
import "./StockDiary.css";
import MonthlySummary from "./MonthlySummary";
import GoalsPage from "./GoalsPage";
import SettingsPage from "./SettingsPage";
import PerformancePage from "./PerformancePage";   // 🔥 추가

const StockDiary = () => {
  /* ---------------- State ---------------- */
  const [entries, setEntries] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState("calendar"); // calendar, list, summary, goals, settings, perf
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    type: "buy",
    name: "",
    price: "",
    qty: "",
    note: "",
    mood: "neutral",
  });

  const MOODS = {
    happy: "🥰",
    neutral: "😐",
    sad: "😭",
    angry: "😡",
    excited: "🤩",
  };

  const formatKey = (date) => date.toISOString().split("T")[0];

  /* ---------------- Load localStorage ---------------- */
  useEffect(() => {
    const saved = localStorage.getItem("stock_diary");
    if (saved) setEntries(JSON.parse(saved));

    const savedTheme = localStorage.getItem("app_theme");
    if (savedTheme)
      document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  /* ---------------- Save localStorage ---------------- */
  useEffect(() => {
    localStorage.setItem("stock_diary", JSON.stringify(entries));
  }, [entries]);

  /* ---------------- Open Form ---------------- */
  const openForm = (entry = null) => {
    if (entry) {
      // 수정 모드 → 날짜도 entry의 날짜로 이동
      setEditingId(entry.id);

      setFormData({
        type: entry.type,
        name: entry.name,
        price: entry.price,
        qty: entry.qty,
        note: entry.note,
        mood: entry.mood,
      });

      const [y, m, d] = entry.dateKey.split("-");
      setSelectedDate(new Date(y, m - 1, d));
    } else {
      // 새 기록 → 날짜 변경하면 안 됨
      setEditingId(null);
      setFormData({
        type: "buy",
        name: "",
        price: "",
        qty: "",
        note: "",
        mood: "neutral",
      });
    }

    setIsFormOpen(true);
  };

  /* ---------------- Save Entry ---------------- */
  const handleSubmit = (e) => {
    e.preventDefault();

    const key = formatKey(selectedDate);
    const entryId = editingId || Date.now().toString();

    const newEntry = {
      id: entryId,
      dateKey: key,
      ...formData,
      price: Number(formData.price),
      qty: Number(formData.qty),
      total: Number(formData.price) * Number(formData.qty),
    };

    setEntries((prev) => {
      const copy = { ...prev };
      if (!copy[key]) copy[key] = [];

      if (editingId) {
        const idx = copy[key].findIndex((e) => e.id === editingId);
        if (idx !== -1) copy[key][idx] = newEntry;
      } else {
        copy[key].push(newEntry);
      }

      return copy;
    });

    setIsFormOpen(false);
  };

  /* ---------------- Delete Entry ---------------- */
  const deleteEntry = (dateKey, id) => {
    setEntries((prev) => {
      const copy = { ...prev };
      copy[dateKey] = copy[dateKey].filter((e) => e.id !== id);
      return copy;
    });
  };

  /* ---------------- Download CSV ---------------- */
  const exportCSV = () => {
    const flat = [];

    Object.keys(entries).forEach((date) => {
      entries[date].forEach((e) => {
        flat.push({
          날짜: date,
          종목: e.name,
          구분: e.type === "buy" ? "매수" : "매도",
          가격: e.price,
          수량: e.qty,
          총액: e.total,
          메모: e.note,
          기분: MOODS[e.mood],
        });
      });
    });

    if (flat.length === 0) return alert("데이터가 없습니다.");

    const csvContent = [
      Object.keys(flat[0]).join(","),
      ...flat.map((row) => Object.values(row).join(",")),
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "stock_diary.csv";
    link.click();
  };

  

  /* ---------------- Calendar Logic ---------------- */
  const y = currentMonth.getFullYear();
  const m = currentMonth.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(new Date(y, m, d));

  /* ---------------- List Renderer ---------------- */
  const renderEntries = () => {
    if (viewMode === "calendar") {
      const key = formatKey(selectedDate);
      return entries[key] || [];
    }

    // 전체보기
    let arr = [];
    Object.keys(entries).forEach((date) => {
      entries[date].forEach((e) => arr.push(e));
    });

    return arr.sort((a, b) => new Date(b.dateKey) - new Date(a.dateKey));
  };

  const list = renderEntries();

  /* ---------------- Reset All ---------------- */
  const resetAllData = () => {
    if (window.confirm("모든 데이터를 삭제할까요?")) {
      localStorage.removeItem("stock_diary");
      localStorage.removeItem("stock_goals");
      window.location.reload();
    }
  };

  /* ---------------- UI Rendering ---------------- */
  return (
    <div className="wrapper">

     <div className="top-bar">
  <h2>📈 주식 매매 일지</h2>

  <div className="top-buttons">
    <button className="export-btn" onClick={exportCSV}>CSV 저장</button>
    <button className="settings-btn" onClick={() => setViewMode("settings")}>설정</button>
  </div>
</div>


      {/* Navigation Buttons */}
      <div className="mode-buttons">
        <button className={viewMode === "calendar" ? "active" : ""} onClick={() => setViewMode("calendar")}>달력</button>
        <button className={viewMode === "list" ? "active" : ""} onClick={() => setViewMode("list")}>전체보기</button>
        <button className={viewMode === "summary" ? "active" : ""} onClick={() => setViewMode("summary")}>월간 요약</button>
        <button className={viewMode === "perf" ? "active" : ""} onClick={() => setViewMode("perf")}>종목별 분석</button> {/* 🔥 추가 */}
        <button className={viewMode === "goals" ? "active" : ""} onClick={() => setViewMode("goals")}>목표</button>
        
      </div>

      {/* Pages */}
      {viewMode === "summary" && <MonthlySummary entries={entries} currentMonth={currentMonth} />}
      {viewMode === "goals" && <GoalsPage />}
      {viewMode === "settings" && <SettingsPage onResetAll={resetAllData} />}
      {viewMode === "perf" && <PerformancePage entries={entries} />} {/* 🔥 분석 페이지 */}

      {/* Calendar View */}
      {viewMode === "calendar" && (
        <>
          <div className="calendar-box">
            <div className="calendar-header">
              <button onClick={() => setCurrentMonth(new Date(y, m - 1, 1))}>◀</button>
              <span>{y}년 {m + 1}월</span>
              <button onClick={() => setCurrentMonth(new Date(y, m + 1, 1))}>▶</button>
            </div>

            <div className="weekdays">
              {["일","월","화","수","목","금","토"].map((d) => <div key={d}>{d}</div>)}
            </div>

            <div className="days">
              {days.map((d, i) => (
                <div
                  key={i}
                  className={
                    d && formatKey(d) === formatKey(selectedDate)
                      ? "day selected"
                      : "day"
                  }
                  onClick={() => d && setSelectedDate(d)}
                >
                  {d && d.getDate()}
                  {d && entries[formatKey(d)]?.length > 0 && (
                    <div className="dot"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 선택한 날짜 기록 리스트 */}
          <div className="entry-list">
            {list.length === 0 ? (
              <div className="empty">해당 날짜의 기록이 없습니다.</div>
            ) : (
              list.map((e) => (
                <div className="entry" key={e.id}>
                  <div className="entry-head">
                    <span className={`tag ${e.type === "buy" ? "buy" : "sell"}`}>
                      {e.type === "buy" ? "매수" : "매도"}
                    </span>
                    <strong>{e.name}</strong>
                    <span className="mood">{MOODS[e.mood]}</span>
                  </div>

                  <div className="entry-info">
                    <span>{e.price.toLocaleString()} × {e.qty}</span>
                    <strong>{e.total.toLocaleString()}원</strong>
                  </div>

                  {e.note && <div className="note">"{e.note}"</div>}

                  <div className="entry-buttons">
                    <button onClick={() => openForm(e)}>수정</button>
                    <button className="delete" onClick={() => deleteEntry(e.dateKey, e.id)}>삭제</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* 전체보기 View */}
      {viewMode === "list" && (
        <div className="entry-list">
          {list.length === 0 ? (
            <div className="empty">기록이 없습니다.</div>
          ) : (
            list.map((e) => (
              <div className="entry" key={e.id}>
                <div className="entry-head">
                  <span className={`tag ${e.type === "buy" ? "buy" : "sell"}`}>
                    {e.type === "buy" ? "매수" : "매도"}
                  </span>
                  <strong>{e.name}</strong>
                  <span className="mood">{MOODS[e.mood]}</span>
                </div>

                <div className="entry-info">
                  <span>{e.price.toLocaleString()} × {e.qty}</span>
                  <strong>{e.total.toLocaleString()}원</strong>
                </div>

                {e.note && <div className="note">"{e.note}"</div>}

                <div className="entry-buttons">
                  <button onClick={() => openForm(e)}>수정</button>
                  <button className="delete" onClick={() => deleteEntry(e.dateKey, e.id)}>삭제</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Button */}
      <button className="add-btn" onClick={() => openForm()}>
        + 기록하기
      </button>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="modal-bg" onClick={() => setIsFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingId ? "기록 수정" : "새 기록"}</h3>

            <form onSubmit={handleSubmit}>
              <div className="toggle">
                <button
                  type="button"
                  className={formData.type === "buy" ? "active" : ""}
                  onClick={() => setFormData({ ...formData, type: "buy" })}
                >
                  매수
                </button>

                <button
                  type="button"
                  className={formData.type === "sell" ? "active" : ""}
                  onClick={() => setFormData({ ...formData, type: "sell" })}
                >
                  매도
                </button>
              </div>

              <input
                required
                placeholder="종목명"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />

              <input
                required
                type="number"
                placeholder="가격"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />

              <input
                required
                type="number"
                placeholder="수량"
                value={formData.qty}
                onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
              />

              <textarea
                placeholder="메모"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              />

              <div className="mood-box">
                {Object.keys(MOODS).map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={formData.mood === m ? "mood-active" : "mood-btn"}
                    onClick={() => setFormData({ ...formData, mood: m })}
                  >
                    {MOODS[m]}
                  </button>
                ))}
              </div>

              <button className="submit-btn">
                {editingId ? "수정 완료" : "저장"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockDiary;
