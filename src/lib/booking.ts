export interface Booking {
	id: string
	start: number // minutes since midnight
	end: number
	label: string
}

export type AvailabilityReasonCode =
	| 'AVAILABLE'
	| 'INVALID_TIME'
	| 'INVALID_DURATION'
	| 'START_NOT_FUTURE'
	| 'ROOM_BLOCKED'
	| 'OVERLAP'

export interface AvailabilityResult {
	available: boolean
	reasonCode: AvailabilityReasonCode
	message: string
}

export function timeToMinutes(time: string): number {
	const [h, m] = time.split(':').map(Number)
	return h * 60 + m
}

export function formatTime(minutes: number): string {
	const h = Math.floor(minutes / 60) % 24
	const m = minutes % 60
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Checks whether a room can be booked for the requested time slot.
 *
 * AC1: Start must be earlier than end; booking cannot start in the past.
 * AC2: Duration must be at most 120 minutes.
 * AC3: A blocked room cannot be booked.
 * AC4: Must not overlap existing bookings (touching endpoints are allowed).
 * AC5: Exactly 120 minutes is allowed.
 * AC6: A booking starting exactly at the current time is unavailable.
 */
export function checkAvailability(
	start: number,
	end: number,
	nowMinutes: number,
	blocked: boolean,
	bookings: readonly Booking[],
): AvailabilityResult {
	if (!Number.isInteger(start) || !Number.isInteger(end) ||
		start < 0 || start >= 1440 || end < 0 || end >= 1440) {
		return {
			available: false,
			reasonCode: 'INVALID_TIME',
			message: 'Start and end must be valid times within the same day (00:00–23:59).',
		}
	}

	if (start >= end) {
		return {
			available: false,
			reasonCode: 'INVALID_TIME',
			message: 'Start time must be earlier than end time.',
		}
	}

	if (start <= nowMinutes) {
		return {
			available: false,
			reasonCode: 'START_NOT_FUTURE',
			message: 'The booking cannot start in the past or at the current time.',
		}
	}

	const duration = end - start
	if (duration > 120) {
		return {
			available: false,
			reasonCode: 'INVALID_DURATION',
			message: `Duration is ${duration} minutes — maximum allowed is 120.`,
		}
	}

	if (blocked) {
		return {
			available: false,
			reasonCode: 'ROOM_BLOCKED',
			message: 'This room is currently blocked and cannot be booked.',
		}
	}

	for (const b of bookings) {
		if (start < b.end && end > b.start) {
			return {
				available: false,
				reasonCode: 'OVERLAP',
				message: `Overlaps with existing booking (${formatTime(b.start)}–${formatTime(b.end)}).`,
			}
		}
	}

	return {
		available: true,
		reasonCode: 'AVAILABLE',
		message: `${formatTime(start)}–${formatTime(end)} · ${duration} min — this slot is available.`,
	}
}
