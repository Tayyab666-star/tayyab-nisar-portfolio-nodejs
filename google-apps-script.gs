const SPREADSHEET_ID = '1XM5V-K-bpFYjvVs2DjYaqN1IH2QYbO4rRCfq6Z6X0IE';
const NOTIFY_EMAIL = 'tnasir536@gmail.com';
const SHARED_SECRET = 'CHANGE_THIS_SECRET';

function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  if (data.secret !== SHARED_SECRET) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Website Audit Leads');
  sheet.appendRow([
    data.createdAt || new Date().toISOString(),
    data.name || '',
    data.email || '',
    data.company || '',
    data.process || '',
    data.message || '',
    data.source || 'Portfolio website',
    'New'
  ]);
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    replyTo: data.email || NOTIFY_EMAIL,
    subject: 'New stuck process audit request: ' + (data.company || data.name || 'Website lead'),
    body: [
      'Name: ' + (data.name || ''),
      'Email: ' + (data.email || ''),
      'Company and country: ' + (data.company || ''),
      'Stuck process: ' + (data.process || ''),
      '',
      data.message || '',
      '',
      'Saved to Google Sheet: Tayyab Nisar LinkedIn and Website Leads, Website Audit Leads tab.'
    ].join('\n')
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
