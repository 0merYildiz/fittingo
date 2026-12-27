/** Isınma ve bitiriş gibi, setle girilmeyen notlar. Uzun olabildiği için kapalı gelir. */
export function AntrenmanNotu({ not }: { not: string }) {
  if (!not) return null
  return (
    <details className="kart antrenman-notu">
      <summary>Isınma ve notlar</summary>
      <p>{not}</p>
    </details>
  )
}
