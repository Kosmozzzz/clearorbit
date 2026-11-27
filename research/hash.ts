import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

/** SHA-256 of a text with Windows line endings normalised to LF, so every machine gets the same hash. */
export function sha256OfText(text: string): string {
  return createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex')
}

export function textSha256(file: URL): string {
  return sha256OfText(readFileSync(file, 'utf8'))
}
