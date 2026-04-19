import type { SessionSummary } from '../../domains/game/types'

const PENALTIES = [
  'Sing the chorus of a song without music for 20 seconds.',
  'Do an overly dramatic sports commentator impression.',
  'Tell a bad joke and keep a perfectly serious face.',
  'Dance in place for 15 seconds without moving your feet.',
  'Speak like a robot for the entire next round.',
  'Give the winner three absurdly serious compliments.',
  'Hold an epic hero pose for 10 seconds.',
  'Tell a one-sentence mini horror story.',
  'Improvise a soap commercial for 12 seconds.',
  'Attempt beatbox for 8 seconds, confidently.',
]

function scoreText(value: string) {
  return [...value].reduce((total, character) => total + character.charCodeAt(0), 0)
}

export function buildPenaltyList(summary: SessionSummary, count = 3) {
  const seed =
    summary.roundsCompleted * 37 +
    summary.interruptions * 17 +
    summary.leaderboard.reduce(
      (total, entry) => total + entry.passes * 11 + entry.place * 7 + scoreText(entry.name),
      0,
    )

  const ranked = PENALTIES.map((penalty, index) => ({
    penalty,
    rank: (seed + scoreText(penalty) + index * 29) % 997,
  }))
    .sort((left, right) => left.rank - right.rank)
    .slice(0, Math.min(count, PENALTIES.length))

  return ranked.map(({ penalty }) => penalty)
}
