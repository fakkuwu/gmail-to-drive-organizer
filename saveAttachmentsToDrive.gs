// Saves attachments from the last 7 days into Drive folders by subject keyword.
// Folders (Invoices, Receipts, Reports) are created in My Drive if they don't exist.
// Processed threads get the "Saved-to-Drive" label so a daily trigger won't save duplicates.

const SAVED_LABEL = 'Saved-to-Drive';

function saveAttachmentsToDrive() {
  const folderMap = {
    "invoice": "Invoices",
    "receipt": "Receipts",
    "report": "Reports"
  };

  const label = GmailApp.getUserLabelByName(SAVED_LABEL) || GmailApp.createLabel(SAVED_LABEL);
  const threads = GmailApp.search(`has:attachment newer_than:7d -label:${SAVED_LABEL}`);

  threads.forEach(thread => {
    thread.getMessages().forEach(msg => {
      const subject = (msg.getSubject() || "").toLowerCase();
      const keyword = Object.keys(folderMap).find(k => subject.includes(k));
      if (!keyword) return;

      const folder = getOrCreateFolder(folderMap[keyword]);
      msg.getAttachments({ includeInlineImages: false }).forEach(file => folder.createFile(file));
    });
    thread.addLabel(label);
  });
}

function getOrCreateFolder(name) {
  const folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}
