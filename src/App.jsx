import { useState, useEffect, useMemo } from "react";
import "./App.css";

const API_URL = "https://jsonplaceholder.typicode.com/users";
const USERS_PER_PAGE = 5;

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);

  function refresh() {
    setLoading(true);
    setError(null);

    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load users");
        return res.json();
      })
      .then((data) => {
        setUsers(data);
        setPage(1);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let cancelled = false;

    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load users");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    return users.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  const totalPages = Math.ceil(filtered.length / USERS_PER_PAGE);
  const start = (page - 1) * USERS_PER_PAGE;
  const paginatedUsers = filtered.slice(start, start + USERS_PER_PAGE);

  return (
    <div className="container">
      <h1>User Directory</h1>

      <div className="toolbar">
        <input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <button onClick={refresh} disabled={loading}>
          Refresh Users
        </button>
      </div>

      {loading && <p className="message">Loading users...</p>}
      {error && (
        <p className="message error">
          {error} <button onClick={refresh}>Try Again</button>
        </p>
      )}
      {!loading && !error && filtered.length === 0 && (
        <p className="message">No users found</p>
      )}

      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="count">
            Showing {paginatedUsers.length} of {filtered.length} user
            {filtered.length !== 1 ? "s" : ""}
          </p>

          <div className="list">
            {paginatedUsers.map((user) => (
              <div
                key={user.id}
                className="card"
                onClick={() => setSelectedUser(user)}
              >
                <div className="avatar">{user.name[0]}</div>
                <div>
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <p>{user.company.name}</p>
                  <p>{user.address.city}</p>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (n) => (
                  <button
                    key={n}
                    className={n === page ? "active" : ""}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                )
              )}
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selectedUser && (
        <div className="overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelectedUser(null)}>
              &times;
            </button>
            <h2>{selectedUser.name}</h2>
            <p>
              <strong>Phone:</strong> {selectedUser.phone}
            </p>
            <p>
              <strong>Email:</strong> {selectedUser.email}
            </p>
            <p>
              <strong>Website:</strong> {selectedUser.website}
            </p>
            <p>
              <strong>Company:</strong> {selectedUser.company.name}
            </p>
            <p>
              <strong>Address:</strong> {selectedUser.address.street},{" "}
              {selectedUser.address.suite}, {selectedUser.address.city}{" "}
              {selectedUser.address.zipcode}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
