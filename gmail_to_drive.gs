// Saves Gmail attachments into category subfolders inside one parent Drive folder.
// Setup: replace YOUR_FOLDER_ID with the ID of your parent folder (from its Drive URL).
// Subfolders (Invoices, Receipts, Resumes) are created automatically if missing.
// Threads whose attachments were saved get the "Saved-to-Drive" label so they are not saved twice.
// Threads with no matching keyword stay unlabeled, so saveAttachmentsToDrive.gs can still pick them up.

const PARENT_FOLDER_ID = 'YOUR_FOLDER_ID';
const PROCESSED_LABEL = 'Saved-to-Drive';

function organizeGmailAttachments() {
  const folderMap = {
    'invoice': 'Invoices',
    'receipt': 'Receipts',
    'resume': 'Resumes'
  };

  const driveRoot = DriveApp.getFolderById(PARENT_FOLDER_ID);
  const label = GmailApp.getUserLabelByName(PROCESSED_LABEL) || GmailApp.createLabel(PROCESSED_LABEL);
  const threads = GmailApp.search('has:attachment -label:' + PROCESSED_LABEL, 0, 100);

  threads.forEach(function (thread) {
    let savedCount = 0;
    thread.getMessages().forEach(function (message) {
      const subject = (message.getSubject() || '').toLowerCase();
      const keyword = Object.keys(folderMap).find(function (k) { return subject.includes(k); });
      if (!keyword) return;

      const folder = getOrCreateSubfolder(driveRoot, folderMap[keyword]);
      const files = message.getAttachments({ includeInlineImages: false });
      files.forEach(function (file) {
        folder.createFile(file);
      });
      savedCount += files.length;
    });
    if (savedCount > 0) thread.addLabel(label);
  });
}

function getOrCreateSubfolder(parent, name) {
  const existing = parent.getFoldersByName(name);
  return existing.hasNext() ? existing.next() : parent.createFolder(name);
}
