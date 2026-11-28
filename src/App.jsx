import { useState, useEffect, useMemo } from "react";
import UserCard from "./components/UserCard";
import RepoList from "./components/RepoList";
import RepoControls from "./components/RepoControls";
import RecentSearches from "./components/RecentSearches"; // === NEW (DAY 21): Import RecentSearches ===
import useDebounce from "./hooks/useDebounce";

const STORAGE_KEY = "github_recent_searches"; // === NEW (DAY 21): Storage key constant ===

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [inputSearch, setInputSearch] = useState("");
  const [repo, setRepo] = useState([]);
  const [repoSearch, setRepoSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("a-z");

  // === NEW (DAY 21): Lazy initializer reads saved history from localStorage once ===
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const debouncedSearchTerm = useDebounce(inputSearch, 500);

  // === NEW (DAY 21): Persist recentSearches to localStorage whenever it changes ===
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentSearches));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [recentSearches]);

  useEffect(() => {
    if (!debouncedSearchTerm) {
      setUser(null);
      setRepo([]);
      setError(null);
      setRepoSearch("");
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError(null);
    setUser(null);
    setRepo([]);
    setRepoSearch("");

    fetch(`https://api.github.com/users/${debouncedSearchTerm}`, { signal })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("User not found. Please check the username and try again.");
          }
          if (response.status === 403) {
            throw new Error("GitHub API rate limit reached. Wait a bit and try again.");
          }
          throw new Error(`Error fetching user, status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setUser(data);
        setLoading(false);

        // === NEW (DAY 21): Record found login at front, deduplicated, max 5 items ===
        if (data?.login) {
          const cleanLogin = data.login;
          setRecentSearches((prev) => {
            const withoutDuplicate = prev.filter(
              (item) => item.toLowerCase() !== cleanLogin.toLowerCase()
            );
            return [cleanLogin, ...withoutDuplicate].slice(0, 5);
          });
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setLoading(false);
        setError(err.message);
        setUser(null);
      });

    fetch(`https://api.github.com/users/${debouncedSearchTerm}/repos`, { signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Error fetching repos`);
        return response.json();
      })
      .then((data) => setRepo(data))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setRepo([]);
      });

    return () => {
      controller.abort();
    };
  }, [debouncedSearchTerm]);

  const filteredRepo = useMemo(() => {
    return [...repo]
      .filter((re) => re.name.toLowerCase().includes(repoSearch.toLowerCase()))
      .sort((a, b) => {
        if (sortOrder === "a-z") {
          return a.name.localeCompare(b.name);
        } else if (sortOrder === "z-a") {
          return b.name.localeCompare(a.name);
        } else if (sortOrder === "stars") {
          return b.stargazers_count - a.stargazers_count;
        }
        return 0;
      });
  }, [repo, repoSearch, sortOrder]);

  // === NEW (DAY 21): Handlers for selecting a saved search or clearing history ===
  const handleSelectRecentSearch = (login) => {
    setInputSearch(login);
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
  };

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", fontFamily: "sans-serif", padding: "20px" }}>
      <h2>GitHub User Finder</h2>

      <input
        type="text"
        value={inputSearch}
        onChange={(e) => setInputSearch(e.target.value)}
        placeholder="Search GitHub username..."
        style={{ width: "100%", padding: "10px", fontSize: "16px", marginBottom: "15px" }}
      />

      {/* === NEW (DAY 21): Render recent search history buttons === */}
      <RecentSearches
        searches={recentSearches}
        onSelectSearch={handleSelectRecentSearch}
        onClearSearches={handleClearRecentSearches}
      />

      {loading && (
        <div
          aria-busy="true"
          style={{
            padding: "16px",
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
            marginBottom: "15px",
            backgroundColor: "#f9fafb",
          }}
        >
          <div style={{ width: "45%", height: "18px", backgroundColor: "#e5e7eb", borderRadius: "4px", marginBottom: "10px" }} />
          <div style={{ width: "80%", height: "14px", backgroundColor: "#e5e7eb", borderRadius: "4px", marginBottom: "8px" }} />
          <div style={{ width: "60%", height: "14px", backgroundColor: "#e5e7eb", borderRadius: "4px" }} />
        </div>
      )}

      {error && (
        <div style={{ padding: "12px", backgroundColor: "#ffe6e6", color: "#d9534f", borderRadius: "4px", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      {user && <UserCard user={user} />}

      {user && (
        <div style={{ marginTop: "25px" }}>
          <h3>Repositories ({filteredRepo.length})</h3>

          <RepoControls
            repoSearch={repoSearch}
            onRepoSearchChange={setRepoSearch}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
          />

          {filteredRepo.length === 0 ? (
            <p style={{ color: "#777" }}>No repositories match your filter.</p>
          ) : (
            <RepoList repo={filteredRepo} />
          )}
        </div>
      )}
    </div>
  );
}