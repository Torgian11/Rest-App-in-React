import styles from './styles.module.css';

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
}

export const RepositoryCard = ({ repo }: { repo: Repository }) => {
  return (
    <div className={styles.card}>
      <h3 className={styles.title}>
        <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
          {repo.full_name}
        </a>
      </h3>
      <p className={styles.description}>{repo.description}</p>
      <div className={styles.stats}>
        <span>⭐ {repo.stargazers_count}</span>
        <span>forks: {repo.forks_count}</span>
        <span>issues: {repo.open_issues_count}</span>
        <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
          View on GitHub
        </a>
      </div>
    </div>
  );
};
