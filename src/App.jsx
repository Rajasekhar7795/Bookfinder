 import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("title");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [numFound, setNumFound] = useState(0);
  const inputRef = useRef(null);

  const pageSize = 20;

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  async function doSearch(newPage = 1) {
    if (!query.trim()) {
      setResults([]);
      setNumFound(0);
      return;
    }
    setLoading(true);
    setError("");

    try {
      const q = encodeURIComponent(query.trim());
      let url;
      if (type === "title") {
        url = `https://openlibrary.org/search.json?title=${q}&page=${newPage}`;
      } else if (type === "author") {
        url = `https://openlibrary.org/search.json?author=${q}&page=${newPage}`;
      } else {
        url = `https://openlibrary.org/search.json?q=${q}&page=${newPage}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();

      setResults(data.docs || []);
      setNumFound(data.numFound || 0);
      setPage(newPage);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch results. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    doSearch(1);
  }

  function nextPage() {
    if (page * pageSize >= numFound) return;
    doSearch(page + 1);
  }

  function prevPage() {
    if (page <= 1) return;
    doSearch(page - 1);
  }

  function coverUrl(doc) {
    if (doc.cover_i)
      return `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`;
    if (doc.isbn && doc.isbn.length)
      return `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-M.jpg`;
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <div className="w-full max-w-4xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold mb-1">BookFinder</h1>
          <p className="text-sm text-gray-600">
            Search books from Open Library — quick, simple, and free.
          </p>
        </header>

        <form onSubmit={onSubmit} className="flex gap-3 mb-4">
          <div className="flex-1">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, or keywords..."
              className="w-full p-3 rounded border outline-none"
            />
            <div className="mt-2 text-xs text-gray-500">
              Tip: try "Pride and Prejudice" or "J.K. Rowling"
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="p-3 rounded border"
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
              <option value="all">All fields</option>
            </select>

            <button
              type="submit"
              className="px-4 py-3 rounded bg-blue-600 text-white"
            >
              Search
            </button>
          </div>
        </form>

        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Results: {numFound.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Page: {page}</div>
        </div>

        <main>
          {loading && (
            <div className="p-6 bg-white rounded shadow text-center">
              Loading results…
            </div>
          )}

          {!loading && error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && results.length === 0 && (
            <div className="p-6 bg-white rounded shadow text-center text-gray-600">
              No results yet. Try a search above.
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((doc) => (
                <article
                  key={doc.key}
                  className="p-4 bg-white rounded shadow flex gap-4"
                >
                  <div className="w-24 flex-shrink-0">
                    {coverUrl(doc) ? (
                      <img
                        src={coverUrl(doc)}
                        alt={doc.title}
                        className="w-24 h-32 object-cover rounded"
                      />
                    ) : (
                      <div className="w-24 h-32 bg-gray-200 flex items-center justify-center text-xs text-gray-500 rounded">
                        No cover
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h2 className="font-semibold">
                      {doc.title}
                      {doc.title && doc.subtitle ? `: ${doc.subtitle}` : ""}
                    </h2>
                    <div className="text-sm text-gray-600">
                      {(doc.author_name || []).join(", ")}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      First published: {doc.first_publish_year || "—"}
                    </div>
                    {doc.subject && doc.subject.length > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        Subjects: {doc.subject.slice(0, 5).join(", ")}
                      </div>
                    )}
                    <div className="mt-3 text-sm">
                      <a
                        className="text-blue-600 underline"
                        href={`https://openlibrary.org${doc.key}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View on Open Library
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={prevPage}
                disabled={page <= 1}
                className="px-4 py-2 rounded border disabled:opacity-50"
              >
                ← Prev
              </button>
              <div className="text-sm text-gray-600">Page {page}</div>
              <button
                onClick={nextPage}
                disabled={page * pageSize >= numFound}
                className="px-4 py-2 rounded border disabled:opacity-50"
              >
                Next →
              </button>
            </div>
          )}
        </main>

        <footer className="mt-8 text-xs text-gray-500 text-center">
          Built with ❤️ using the Open Library API.
        </footer>
      </div>
    </div>
  );
}
