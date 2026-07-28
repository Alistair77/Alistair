export interface GitHubRepo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  topics: string[];
  language: string;
  stargazers_count: number;
  updated_at: string;
  rank?: string;
}

const RANK_THRESHOLDS = [
  { min: 10, rank: 'S' },
  { min: 5, rank: 'A' },
  { min: 3, rank: 'B' },
  { min: 1, rank: 'C' },
  { min: 0, rank: 'D' },
];

function computeRank(repo: GitHubRepo): string {
  const score = repo.stargazers_count + (repo.topics?.length || 0) * 0.5;
  for (const t of RANK_THRESHOLDS) {
    if (score >= t.min) return t.rank;
  }
  return 'D';
}

export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?sort=updated&per_page=50&type=public`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data
      .filter((r: any) => !r.fork && r.name !== username && (r.topics || []).includes('complete'))
      .map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description || 'No description',
        html_url: r.html_url,
        topics: r.topics || [],
        language: r.language || 'Unknown',
        stargazers_count: r.stargazers_count || 0,
        updated_at: r.updated_at,
        rank: computeRank(r),
      }))
      .slice(0, 12);
  } catch {
    return [];
  }
}

export const CURATED_PROJECTS = [
  {
    name: 'ragstar',
    description: 'Hybrid search RAG with dense and BM25 fusion via RRF, Cohere rerank, and Ollama embeddings.',
    html_url: 'https://github.com/Alistair77/ragstar',
    topics: ['AI', 'RAG', 'Python', 'FastAPI'],
    language: 'Python',
    rank: 'S',
    complete: true,
  },
  {
    name: 'HawkAI Login',
    description: '3D security-camera login with shader ribbons and particle atmosphere in React + Three.js.',
    html_url: 'https://github.com/Alistair77',
    topics: ['Web', '3D', 'React', 'Three.js'],
    language: 'TypeScript',
    rank: 'A',
    complete: true,
  },
  {
    name: 'Quantasphere',
    description: 'Interactive hero with cursor-driven video scrubbing and glass-morphism UI.',
    html_url: 'https://github.com/Alistair77',
    topics: ['Web', 'Creative', 'JS'],
    language: 'JavaScript',
    rank: 'A',
    complete: true,
  },
  {
    name: 'Study Snippets',
    description: 'Full-stack monorepo with an Android app in Kotlin Compose and a FastAPI + Supabase backend.',
    html_url: 'https://github.com/Alistair77/study_snipp',
    topics: ['Mobile', 'Full-Stack', 'Kotlin'],
    language: 'Kotlin',
    rank: 'B',
    complete: true,
  },
  {
    name: 'Health Weight',
    description: 'Android health and weight tracking app built with Jetpack Compose and Material Design.',
    html_url: 'https://github.com/Alistair77/health-weight-app-compose',
    topics: ['Mobile', 'Kotlin', 'Compose'],
    language: 'Kotlin',
    rank: 'B',
    complete: true,
  },
  {
    name: 'AAPL Prediction',
    description: 'Apple stock short-horizon prediction models using ML and time-series analysis.',
    html_url: 'https://github.com/Alistair77/AAPL_stock_prediction-2024',
    topics: ['ML', 'Python', 'Finance'],
    language: 'Jupyter Notebook',
    rank: 'C',
    complete: true,
  },
].filter((p) => p.complete);
