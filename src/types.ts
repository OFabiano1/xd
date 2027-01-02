export interface SocialLink {
  label: string
  handle: string
  href: string
}

export interface SpotifyTrack {
  name: string
  artist: string
  album: string
  image: string
  url: string
  playedAt: number
}

export interface SpotifyData {
  isMocked: boolean
  /** unix (segundos) da última coleta; 0 = mock */
  updated: number
  tracks: SpotifyTrack[]
}

export interface GithubData {
  /** true = cópia local só pro `npm run dev`; no ar entra o que o deploy busca */
  sample: boolean
  /** contribuições no último ano, do jeito que o GitHub conta */
  total: number
  /** primeiro dia de `counts`, sempre um domingo */
  from: string
  counts: number[]
}
