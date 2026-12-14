import { createServerFn } from '@tanstack/react-start'
import {
  isVideoId,
  normalizeExercise,
  parseDuration,
  pickDemoVideos,
} from '#/lib/exercise-demo'
import type { Candidate, DemoResult } from '#/lib/exercise-demo'

const API = 'https://www.googleapis.com/youtube/v3'
const SEARCH_SIZE = 25
const CACHE_MS = 7 * 24 * 60 * 60 * 1000
const CACHE_MAX = 500

// One search costs 101 of the 10,000 daily YouTube API units, so each
// Exercise is looked up once and kept. This cache lives only as long as the
// server instance; the Exercise Library will store the pick for good once it
// exists in Supabase.
const cache = new Map<string, { at: number; result: DemoResult }>()

function validateExercise(input: unknown) {
  const raw =
    typeof input === 'object' && input !== null && 'exercise' in input
      ? input.exercise
      : undefined
  if (typeof raw !== 'string') throw new Error('exercise must be a string')
  const exercise = raw.trim().replace(/\s+/g, ' ')
  if (exercise.length < 2 || exercise.length > 80) {
    throw new Error('exercise must be 2 to 80 characters')
  }
  if (!/^[\p{L}\p{N} '’()&/.,-]+$/u.test(exercise)) {
    throw new Error('exercise has characters an Exercise name never has')
  }
  return { exercise }
}

async function youtube(path: string, params: Record<string, string>) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) throw new Error('YOUTUBE_API_KEY is not set')
  // The key goes in a header, not the URL, so it never lands in access logs.
  const res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
    headers: { 'X-Goog-Api-Key': key, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`YouTube ${path} answered ${res.status}`)
  return (await res.json()) as { items?: Array<any> }
}

async function searchYouTube(exercise: string): Promise<Array<Candidate>> {
  const search = await youtube('search', {
    part: 'id',
    q: `how to ${exercise} proper form`,
    type: 'video',
    videoEmbeddable: 'true',
    videoSyndicated: 'true',
    videoDefinition: 'high',
    safeSearch: 'strict',
    relevanceLanguage: 'en',
    order: 'relevance',
    maxResults: String(SEARCH_SIZE),
  })
  const ids = (search.items ?? [])
    .map((item) => item?.id?.videoId)
    .filter(isVideoId)
  if (ids.length === 0) return []

  const details = await youtube('videos', {
    part: 'snippet,statistics,contentDetails,status',
    id: ids.join(','),
    maxResults: String(SEARCH_SIZE),
  })
  return (details.items ?? []).map((v): Candidate => ({
    videoId: String(v.id),
    title: String(v.snippet?.title ?? ''),
    channelTitle: String(v.snippet?.channelTitle ?? ''),
    description: String(v.snippet?.description ?? ''),
    publishedAt: String(v.snippet?.publishedAt ?? ''),
    viewCount: Number(v.statistics?.viewCount ?? 0),
    likeCount:
      v.statistics?.likeCount === undefined
        ? null
        : Number(v.statistics.likeCount),
    durationSeconds: parseDuration(String(v.contentDetails?.duration ?? '')),
    embeddable: v.status?.embeddable === true,
    isPublic: v.status?.privacyStatus === 'public',
    isLive: (v.snippet?.liveBroadcastContent ?? 'none') !== 'none',
  }))
}

/**
 * Finds the Exercise Demo videos for one Exercise: the most-watched YouTube
 * tutorials that really show it, best first.
 */
export const findExerciseDemo = createServerFn({ method: 'GET' })
  .validator(validateExercise)
  .handler(async ({ data }): Promise<DemoResult> => {
    const { exercise } = data
    const cacheKey = normalizeExercise(exercise)
    const hit = cache.get(cacheKey)
    if (hit && Date.now() - hit.at < CACHE_MS) {
      return { ...hit.result, exercise }
    }

    let result: DemoResult
    try {
      const videos = pickDemoVideos(exercise, await searchYouTube(exercise))
      result = videos.length
        ? { status: 'found', exercise, videos }
        : { status: 'not-found', exercise }
    } catch (error) {
      console.error('[exercise-demo]', exercise, error)
      return { status: 'unavailable', exercise }
    }

    if (cache.size >= CACHE_MAX) {
      cache.delete(cache.keys().next().value as string)
    }
    cache.set(cacheKey, { at: Date.now(), result })
    return result
  })
