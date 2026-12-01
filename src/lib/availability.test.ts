import { describe, expect, it } from 'vitest'
import { checkRequest, validateRequest } from './availability'
import { checkAvailability, type Booking } from './booking'

const bookings: readonly Booking[] = Object.freeze([
	Object.freeze({ id: 'b1', start: 600, end: 660, label: 'Faculty Meeting' }),
	Object.freeze({ id: 'b2', start: 780, end: 840, label: 'Study Group' }),
])

describe('Duration input conversion', () => {
	it.each(['', '9:00', '24:00', '12:60', '11:00:00', 'abc', ' 11:00'])('rejects invalid time %j', (time) => {
		expect(checkRequest(time, '60', false, bookings)).toMatchObject({ available: false, reasonCode: 'INVALID_TIME' })
	})

	it.each(['', '0', '-1', '1.5', '60min', '1e2', 'Infinity', 'NaN', ' 60', '60.0'])('rejects invalid duration %j', (duration) => {
		expect(checkRequest('11:00', duration, false, bookings)).toMatchObject({ available: false, reasonCode: 'INVALID_DURATION' })
	})

	it('rejects 121 minutes with the maximum duration message and leaves bookings unchanged', () => {
		const original = structuredClone(bookings)
		const result = checkRequest('14:00', '121', false, bookings)

		expect(result).toEqual({
			available: false,
			reasonCode: 'INVALID_DURATION',
			message: 'Enter a positive whole number of minutes. The maximum booking duration is 120 minutes.',
		})
		expect(bookings).toEqual(original)
	})

	it.each([['09:59', '1', 599, 600], ['11:00', '120', 660, 780], ['23:58', '1', 1438, 1439]])('converts %s plus %s minutes', (time, duration, start, end) => {
		expect(validateRequest(time, duration)).toEqual({ valid: true, start, end })
	})

	it('gives actionable messages for empty fields', () => {
		expect(checkRequest('', '60', false, bookings).message).toBe('Enter a start time in HH:mm format.')
		expect(checkRequest('11:00', '', false, bookings).message).toBe('Enter a duration from 1 to 120 whole minutes.')
	})
})

describe('Availability result mapping', () => {
	it.each([
		['11:00', '60', false, 'AVAILABLE'],
		['09:59', '1', false, 'AVAILABLE'],
		['11:00', '120', false, 'AVAILABLE'],
		['14:00', '1', false, 'AVAILABLE'],
		['08:59', '1', false, 'START_NOT_FUTURE'],
		['09:00', '60', false, 'START_NOT_FUTURE'],
		['11:00', '60', true, 'ROOM_BLOCKED'],
		['10:00', '60', false, 'OVERLAP'],
		['09:59', '2', false, 'OVERLAP'],
		['10:59', '2', false, 'OVERLAP'],
		['09:30', '120', false, 'OVERLAP'],
		['13:00', '60', false, 'OVERLAP'],
		['12:00', '61', false, 'OVERLAP'],
		['23:58', '1', false, 'AVAILABLE'],
		['23:59', '1', false, 'INVALID_TIME'],
		['23:30', '60', false, 'INVALID_TIME'],
	] as const)('%s + %s (blocked=%s) returns %s', (time, duration, blocked, reasonCode) => {
		const result = checkRequest(time, duration, blocked, bookings)
		expect(result.reasonCode).toBe(reasonCode)
		expect(result.available).toBe(reasonCode === 'AVAILABLE')
		expect(result.message.length).toBeGreaterThan(0)
	})

	it('keeps the two bookings unchanged across repeated checks', () => {
		const original = structuredClone(bookings)
		for (let i = 0; i < 3; i++) {
			checkRequest('11:00', '60', false, bookings)
			checkRequest('13:00', '60', false, bookings)
			checkRequest('11:00', '60', true, bookings)
		}
		expect(bookings).toEqual(original)
	})

	it.each([[NaN, 720], [660, Infinity], [660.5, 720], [-1, 60], [1439, 1440]])('engine rejects invalid numeric interval %s–%s', (start, end) => {
		expect(checkAvailability(start, end, 540, false, bookings)).toMatchObject({ available: false, reasonCode: 'INVALID_TIME' })
	})
})
