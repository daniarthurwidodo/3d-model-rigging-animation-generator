import { useState } from 'react'
import { useNodeSettings } from '~/hooks/use_node_settings'
import { NODE_KIND } from '~/lib/pipeline'

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const BLOB_URL_PREFIX = 'blob:'

function findFileProblem(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Use a PNG, JPEG or WebP image.'
  if (file.size > MAX_IMAGE_BYTES) return 'The image must be 20 MB or smaller.'
  return null
}

export function useImageUpload() {
  const { settings: image, update } = useNodeSettings(NODE_KIND.IMAGE)
  const [problem, setProblem] = useState<string | null>(null)

  function selectFile(file?: File) {
    if (!file) return
    const fileProblem = findFileProblem(file)
    setProblem(fileProblem)
    if (fileProblem) return
    if (image.url.startsWith(BLOB_URL_PREFIX)) URL.revokeObjectURL(image.url)
    update({ url: URL.createObjectURL(file), name: file.name })
  }

  return { image, problem, selectFile }
}
