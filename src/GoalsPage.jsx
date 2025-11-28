import React, { useState, useEffect } from "react";
import "./GoalsPage.css";

const GoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [text, setText] = useState("");

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("stock_goals");
    if (saved) setGoals(JSON.parse(saved));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("stock_goals", JSON.stringify(goals));
  }, [goals]);

  const addGoal = () => {
    if (text.trim() === "") return;
    const newGoal = {
      id: Date.now(),
      text,
      done: false
    };
    setGoals((prev) => [...prev, newGoal]);
    setText("");
  };

  const toggleGoal = (id) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g))
    );
  };

  const deleteGoal = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const doneCount = goals.filter((g) => g.done).length;
  const percent = goals.length === 0 ? 0 : Math.round((doneCount / goals.length) * 100);

  return (
    <div className="goals-wrapper">
      <h2 className="goals-title">🎯 달성 목표</h2>

      {/* Progress Bar */}
      <div className="progress-box">
        <div className="progress-label">
          달성률: <strong>{percent}%</strong>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percent}%` }}></div>
        </div>
      </div>

      {/* Input */}
      <div className="goal-input-box">
        <input
          type="text"
          placeholder="목표를 입력하세요 (예: 이번 달 매매 10회)"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button onClick={addGoal}>추가</button>
      </div>

      {/* List */}
      <div className="goals-list">
        {goals.length === 0 ? (
          <div className="empty">아직 목표가 없습니다!</div>
        ) : (
          goals.map((g) => (
            <div key={g.id} className="goal-card">
              <div className="goal-left">
                <input
                  type="checkbox"
                  checked={g.done}
                  onChange={() => toggleGoal(g.id)}
                />
                <span className={g.done ? "goal-text done" : "goal-text"}>
                  {g.text}
                </span>
              </div>

              <button className="delete-btn" onClick={() => deleteGoal(g.id)}>
                삭제
              </button>
            </div>
          ))
        )}
      </div>

      <div className="bottom-space"></div>
    </div>
  );
};

export default GoalsPage;
