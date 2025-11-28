import React, { useState, useEffect } from "react";
import "./SettingsPage.css";

const SettingsPage = ({ onResetAll }) => {
  const [theme, setTheme] = useState("orange");
  const [autoBackup, setAutoBackup] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("app_theme");
    const savedBackup = localStorage.getItem("auto_backup");

    if (savedTheme) setTheme(savedTheme);
    if (savedBackup) setAutoBackup(savedBackup === "true");
  }, []);

  useEffect(() => {
  localStorage.setItem("app_theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}, [theme]);


  useEffect(() => {
    localStorage.setItem("auto_backup", autoBackup);
  }, [autoBackup]);

  return (
    <div className="settings-wrapper">
      <h2 className="settings-title">⚙️ 설정</h2>

      {/* Theme Selector */}
      <div className="section">
        <h3>🎨 테마 변경</h3>
        <div className="theme-row">
          {["orange", "light", "dark"].map((t) => (
            <button
              key={t}
              className={`theme-btn ${theme === t ? "active" : ""}`}
              onClick={() => setTheme(t)}
            >
              {t === "orange" && "🍊 오렌지"}
              {t === "light" && "🌤 라이트"}
              {t === "dark" && "🌙 다크"}
            </button>
          ))}
        </div>
      </div>

      {/* Auto backup toggle */}
      <div className="section">
        <h3>🔄 자동 CSV 백업</h3>
        <div className="toggle-row">
          <span>앱 실행 시 자동으로 CSV 저장</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={autoBackup}
              onChange={(e) => setAutoBackup(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      {/* Reset All */}
      <div className="section danger">
        <h3>🗑 전체 데이터 초기화</h3>
        <p>모든 기록(매매일지 + 목표)이 영구 삭제됩니다.</p>
        <button className="reset-btn" onClick={onResetAll}>
          전체 초기화
        </button>
      </div>

      {/* App Info */}
      <div className="section">
        <h3>ℹ️ 앱 정보</h3>
        <p>주식 매매 일지 v1.0</p>
        <p>제작: 2024270636 황유림</p>
      </div>

      <div className="bottom-space" />
    </div>
  );
};

export default SettingsPage;
