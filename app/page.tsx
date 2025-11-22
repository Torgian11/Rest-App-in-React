'use client';

import { useState, FormEvent } from 'react';
import styles from './page.module.css';
import {Repository, RepositoryCard} from './components/repository-card';

interface SearchResult {
  total_count: number;
  incomplete_results: boolean;
  items: Repository[];
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [language, setLanguage] = useState('');

  const [sort, setSort] = useState('stars');

  const handleSearch = async (e?: FormEvent | number) => {
    let newPage = 1;
    if (typeof e === 'number') {
      newPage = e;
    } else if (e) {
      e.preventDefault();
    }

    if (!query) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const searchQuery = [query];
      if (language) {
        searchQuery.push(`language:${language}`);
      }
      const encodedQuery = encodeURIComponent(searchQuery.join('+'));

      const response = await fetch(
        `https://api.github.com/search/repositories?q=${encodedQuery}&page=${newPage}&per_page=10&sort=${sort}`
      );
      if (!response.ok) {
        if (response.status === 403) {
          const errorData = await response.json();
          setError(errorData.message);
        } else {
          throw new Error('Failed to fetch data from GitHub API');
        }
        return;
      }
      const data: SearchResult = await response.json();
      setResults(data);
      setPage(newPage);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      handleSearch(page - 1);
    }
  };

  const handleNextPage = () => {
    if (results && page * 10 < results.total_count) {
      handleSearch(page + 1);
    }
  };

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>GitHub Repository Search</h1>
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for repositories..."
          className={styles.searchInput}
        />
        <input
          type="text"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          placeholder="Filter by language..."
          className={styles.searchInput}
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={styles.searchInput}
        >
          <option value="stars">Stars</option>
          <option value="forks">Forks</option>
          <option value="updated">Updated</option>
        </select>
        <button
          type="submit"
          className={styles.searchButton}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {loading && (
        <div className={styles.loaderContainer}>
          <div className={styles.loader}></div>
        </div>
      )}
      {error && <p className={styles.error}>{error}</p>}

      {results && (
        <>
          <p>
            Showing {results.items.length} of {results.total_count} results
          </p>
          {results.total_count === 0 && (
            <p>No results found for "{query}".</p>
          )}
          <div className={styles.resultsGrid}>
            {results.items.map((repo) => (
              <RepositoryCard key={repo.id} repo={repo} />
            ))}
          </div>
          <div className={styles.pagination}>
            <button onClick={handlePrevPage} disabled={page === 1}>
              Previous
            </button>
            <span>Page {page}</span>
            <button
              onClick={handleNextPage}
              disabled={!results || page * 10 >= results.total_count}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}
