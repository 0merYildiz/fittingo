import { ANTRENMAN_TURLERI } from './antrenman'
import type { AntrenmanTuru } from './veritabani'

interface Ozellikler {
  secili: AntrenmanTuru | null
  sec: (tur: AntrenmanTuru | null) => void
}

export function AntrenmanTuruSecimi({ secili, sec }: Ozellikler) {
  return (
    <fieldset className="alan">
      <legend>Tür (isteğe bağlı)</legend>
      <div className="secenekler cesitler">
        {(Object.keys(ANTRENMAN_TURLERI) as AntrenmanTuru[]).map((tur) => (
          <label key={tur}>
            {/* Seçili olana yeniden dokununca seçim kalkar. */}
            <input
              type="checkbox"
              checked={secili === tur}
              onChange={(olay) => sec(olay.target.checked ? tur : null)}
            />
            {ANTRENMAN_TURLERI[tur]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
