export default function RecentSearches({ searches, onSelectSearch, onClearSearches }) {
  if (searches.length === 0) return null;

  return (
    <div style={{ marginBottom: "15px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <span style={{ fontSize: "13px", color: "#555", fontWeight: 600 }}>Recent Searches</span>
        <button
          type="button"
          onClick={onClearSearches}
          style={{
            background: "none",
            border: "none",
            color: "#d9534f",
            cursor: "pointer",
            fontSize: "12px",
            padding: 0,
          }}
        >
          Clear
        </button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {searches.map((login) => (
          <button
            key={login}
            type="button"
            onClick={() => onSelectSearch(login)}
            style={{
              padding: "4px 10px",
              borderRadius: "999px",
              border: "1px solid #d1d5db",
              backgroundColor: "#f3f4f6",
              color: "#111827",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            {login}
          </button>
        ))}
      </div>
    </div>
  );
}