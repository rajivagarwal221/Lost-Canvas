// Drawn marks for the five worlds. They replace font symbols (✿ A ♪ ☾ ★),
// which look different on every device.
const marks = [
  // The Golden Glade: a four-petal bloom
  'M12 10a2 2 0 1 0 0.01 0M12 10c-2-4 2-6 0-7M14 12c4-2 6 2 7 0M12 14c2 4-2 6 0 7M10 12c-4 2-6-2-7 0',
  // Library of Whispers: an open book
  'M12 7C9.5 5 6 5 4 6v12c2-1 5.5-1 8 1 2.5-2 6-2 8-1V6c-2-1-5.5-1-8 1zM12 7v12',
  // The Singing Grove: two beamed notes
  'M9 17V6l8-2v11M7 17a2 2 0 1 0 0.01 0M15 15a2 2 0 1 0 0.01 0',
  // Moonlit Mystery: a crescent
  'M15 4a8 8 0 1 0 5 13A6.5 6.5 0 0 1 15 4z',
  // The Stray Stars: a four-point star
  'M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
]
export function WorldMark({ world }: { world: number }) {
  return (
    <svg
      className="world-mark"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={marks[world % marks.length]} />
    </svg>
  )
}
