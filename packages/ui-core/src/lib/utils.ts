import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { extendTailwindMerge, twMerge } from 'tailwind-merge'

const mergeEuler = extendTailwindMerge({ prefix: 'euler' })

export function cn(...inputs: ClassValue[]): string {
    // Merge the prefixed library namespace and unprefixed consumer classes independently.
    return twMerge(mergeEuler(clsx(inputs)))
}
