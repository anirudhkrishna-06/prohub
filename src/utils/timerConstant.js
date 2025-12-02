export const TIMER_MODES = {
  FOCUS: 'focus',
  SHORT_BREAK: 'short_break',
  LONG_BREAK: 'long_break'
}

export const DEFAULT_TIMER_SETTINGS = {
  [TIMER_MODES.FOCUS]: 25 * 60, // 25 minutes in seconds
  [TIMER_MODES.SHORT_BREAK]: 5 * 60, // 5 minutes
  [TIMER_MODES.LONG_BREAK]: 15 * 60, // 15 minutes
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: true,
  autoStartFocus: false,
  soundEnabled: true,
  desktopNotifications: true
}

export const SOUNDS = {
  TIMER_START: 'timer_start',
  TIMER_END: 'timer_end',
  BREAK_START: 'break_start',
  BREAK_END: 'break_end'
}