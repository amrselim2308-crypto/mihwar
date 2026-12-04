-- Live classes (simple mode): teacher pastes an external meeting link on a confirmed booking.
ALTER TABLE `booking_requests`
  ADD COLUMN `meetingUrl` varchar(500) NULL AFTER `notes`;
