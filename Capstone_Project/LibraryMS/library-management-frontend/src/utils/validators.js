// Client-side checks give instant feedback; the backend validates everything again.
export const PASSWORD_HINT = 'Use 8-64 characters with at least one letter and one number'

export const isStrongPassword = (p) => /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/.test(p)
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
export const isPhone = (p) => !p || /^[0-9+ -]{7,20}$/.test(p)
export const isIsbn = (value) => /^(\d{13}|\d{9}[\dXx])$/.test(value.replace(/[\s-]/g, ''))
