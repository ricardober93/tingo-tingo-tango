import type { SessionSummary } from '../../domains/game/types'

const PENALTIES = [
  'Canta el coro de una canción sin música durante 20 segundos.',
  'Haz una imitación dramática de un narrador de fútbol.',
  'Cuenta un chiste malo y mantén la seriedad hasta el final.',
  'Baila 15 segundos sin moverte del mismo punto.',
  'Habla como robot durante la próxima ronda completa.',
  'Di tres elogios absurdamente serios al ganador.',
  'Haz una pose épica y sostenla durante 10 segundos.',
  'Cuenta una mini historia de terror en una sola frase.',
  'Improvisa un comercial de jabón por 12 segundos.',
  'Haz beatbox o intenta hacerlo durante 8 segundos.',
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
