export default function RepoControls({
  repoSearch,
  onRepoSearchChange,
  sortOrder,
  onSortOrderChange,
}) {
  return (
    <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
      <input
        value={repoSearch}
        type="text"
        placeholder="Filter repo by name..."
        onChange={(e) => onRepoSearchChange(e.target.value)}
        style={{ flex: 1, padding: "8px" }}
      />
      <select
        value={sortOrder}
        onChange={(e) => onSortOrderChange(e.target.value)}
        style={{ padding: "8px" }}
      >
        <option value="a-z">A-Z</option>
        <option value="z-a">Z-A</option>
        <option value="stars">Stars</option>
      </select>
    </div>
  );
}