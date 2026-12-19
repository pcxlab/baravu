export {}

declare global {
  interface Window {
    baravu: {
      platform: string
      copyText: (text: string) => Promise<boolean>
      insertText: (text: string) => Promise<boolean>
    }
  }
}