const crypto = require('crypto');
const { DateTime } = require('luxon');

function signedJapaExport(report, records, config) {
  const secret = config.secret;
  if (typeof secret !== 'string' || secret.length < 32) throw new Error('Signing secret not configured');
  const configuredId = String(config.meetingId || '').replace(/\s/g, '');
  const meetingId = String(report.zoom_meeting_id || '').replace(/\s/g, '');
  const topic = config.topic || 'Daily Zoom Japa';
  if (!(configuredId && meetingId === configuredId) && report.topic !== topic) {
    throw new Error('Report is not from the configured Daily Zoom Japa');
  }
  if (typeof report.public_id !== 'string' || !/^[a-f0-9]{24}$/.test(report.public_id)) throw new Error('Invalid report identity');
  const day = DateTime.fromFormat(report.report_date, 'dd/MM/yyyy', { zone: report.timezone });
  if (!day.isValid || day.toFormat('dd/MM/yyyy') !== report.report_date || !report.timezone || report.timezone.length > 100) throw new Error('Invalid session date');
  if (!Array.isArray(records) || records.length > 500) throw new Error('Report too large');
  const participants = records.map(row => {
    const name = row.participant_name;
    const minutes = row.duration_minutes;
    if (typeof name !== 'string' || !name.trim() || name.length > 300 || !Number.isInteger(minutes) || minutes < 0 || minutes > 1440) throw new Error('Invalid participant data');
    return { name, minutes };
  });
  const payload = Buffer.from(JSON.stringify({ version:1, reportId:report.public_id, day:day.toISODate(), timezone:report.timezone, participants })).toString('base64url');
  return { payload, signature:crypto.createHmac('sha256',secret).update(payload).digest('hex') };
}
module.exports = { signedJapaExport };
