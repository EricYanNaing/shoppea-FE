import { useMemo } from 'react'
import { Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

function shareableFile(id: string, src: string) {
  if (!navigator.share || !navigator.canShare || !src.startsWith('data:image/png;base64,')) return
  try {
    const bytes = Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0))
    const file = new File([bytes], id + '.png', { type: 'image/png' })
    if (navigator.canShare({ files: [file] })) return file
  } catch {
    // The adjacent download link is always available.
  }
}

export function ShareQr({ id, src }: { id: string; src: string }) {
  const { t } = useTranslation()
  const file = useMemo(() => shareableFile(id, src), [id, src])
  if (!file) return null
  async function share() {
    if (!file) return
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast.error(t('saveQrInstead'))
    }
  }
  return (
    <button type="button" className="secondary" onClick={share}>
      <Share2 size={16} />
      {t('shareQr')}
    </button>
  )
}
