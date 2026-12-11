"use client";

import { CalendarWorkspace, type CalendarWorkspaceProps } from "@/components/motion/calendar-workspace";

export type {
  CalendarAttendee,
  CalendarColor,
  CalendarCreateRequest,
  CalendarEvent,
  CalendarLabels,
  CalendarRsvp,
  CalendarSource,
  CalendarView,
} from "@/components/motion/calendar-workspace";

export type TeamCalendarProps = CalendarWorkspaceProps;

/**
 * Shared team calendar: one column per person calendar (any `CalendarSource`
 * with an `avatar`). Drag an event into another column to hand it over,
 * invites show as hatched busy time, and the guest picker marks who is free.
 */
export function TeamCalendar({ initialView = "team", ...props }: TeamCalendarProps) {
  return <CalendarWorkspace initialView={initialView} {...props} />;
}

/** Alias matching the documented `CalendarTeam` name. */
export const CalendarTeam = TeamCalendar;
