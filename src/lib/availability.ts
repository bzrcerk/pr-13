import { checkAvailability, timeToMinutes, type AvailabilityResult, type Booking } from './booking'

export const DEMO_TIME = '09:00'

type ValidatedRequest =
	| { valid: true; start: number; end: number }
	| { valid: false; result: AvailabilityResult }

/** Convert form strings without accepting partial numbers or normalizing invalid times. */
export function validateRequest(startTime: string, durationText: string): ValidatedRequest {
	if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
		return {
			valid: false,
			result: {
				available: false,
				reasonCode: 'INVALID_TIME',
				message: startTime === '' ? 'Enter a start time in HH:mm format.' : 'Enter a valid start time in HH:mm format (00:00–23:59).',
			},
		}
	}
	const duration = Number(durationText)
	if (!/^\d+$/.test(durationText) || !Number.isInteger(duration) || duration < 1 || duration > 120) {
		return {
			valid: false,
			result: {
				available: false,
				reasonCode: 'INVALID_DURATION',
				message: durationText === '' ? 'Enter a duration from 1 to 120 whole minutes.' : 'Enter a positive whole number of minutes. The maximum booking duration is 120 minutes.',
			},
		}
	}
	const start = timeToMinutes(startTime)
	return { valid: true, start, end: start + duration }
}

export function checkRequest(
	startTime: string,
	duration: string,
	blocked: boolean,
	bookings: readonly Booking[],
): AvailabilityResult {
	const request = validateRequest(startTime, duration)
	if (!request.valid) return request.result
	return checkAvailability(request.start, request.end, timeToMinutes(DEMO_TIME), blocked, bookings)
}
