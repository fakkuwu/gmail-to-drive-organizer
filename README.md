# Gmail to Google Drive Organizer

This automation script uses Google Apps Script to scan Gmail for incoming emails with attachments and automatically save them to organized Google Drive folders by category (e.g., invoices, receipts, resumes).

## 📦 Features
- Scans Gmail for messages with attachments
- Categorizes files by keywords in the subject line (not case-sensitive)
- Saves attachments into matching Google Drive folders, creating any missing folders
- Labels emails `Saved-to-Drive` once their attachments are saved, so nothing is saved twice
- Skips inline images (like email signature logos)
- Easily customizable for personal or team workflows

## 📁 Scripts
| File | What it does |
|------|--------------|
| `gmail_to_drive.gs` | Saves into subfolders (Invoices, Receipts, Resumes) inside one parent folder you choose |
| `saveAttachmentsToDrive.gs` | Saves the last 7 days of attachments into Invoices, Receipts, and Reports folders in My Drive. Good for a daily trigger |

Both files can live in the same Apps Script project.

## ⚙️ Setup
1. Go to [script.google.com](https://script.google.com) and create a new project.
2. Paste in one or both `.gs` files.
3. For `gmail_to_drive.gs`, replace `YOUR_FOLDER_ID` with your parent folder's ID (the part of its Drive URL after `/folders/`).
4. Run the function once and approve the Gmail/Drive permissions.
5. Optional: add a time-driven trigger (e.g., daily) to run it automatically.

To add categories, add a `"keyword": "Folder Name"` entry to `folderMap`.

## 🧪 Local Test (no Google account needed)
`tests/local_test.js` runs both scripts with Node.js against in-memory stand-ins for Gmail and Drive, loaded with 5 **sample** emails. It runs both scripts back to back, then runs them again to make sure nothing is saved twice.

```bash
node tests/local_test.js
```

![Local test run with sample emails](screenshots/local_test_run.png)

## 🔧 Tools Used
- Google Apps Script
- Gmail API
- Google Drive API

## 📄 Example Use Cases
- Automatically save receipts from a specific vendor to a "Receipts" folder
- Move all invoices to a dated subfolder for bookkeeping
- Organize job applications by sender

## 💡 Skills Demonstrated
- Google Workspace automation
- File categorization logic
- Practical scripting in Apps Script

## 🛠️ Recent Updates (December 2026)
- **Fixed:** both scripts labeled every email with an attachment as `Saved-to-Drive`, even when its subject matched no keyword and nothing was saved. Because both scripts skip that label, running one made the other skip those emails (for example, a "report" email was never saved by `saveAttachmentsToDrive.gs` if `gmail_to_drive.gs` ran first). Now only emails whose attachments were actually saved get the label.
- **Added:** a local test (`tests/local_test.js`) that checks this case. Before the fix, 2 of its 6 checks failed.

## 🛠️ Earlier Updates (November 2026)
- **Fixed:** both scripts saved the same attachments again on every run. Processed threads are now labeled `Saved-to-Drive` and skipped next time.
- **Fixed:** `gmail_to_drive.gs` matched keywords case-sensitively, so subjects like "your receipt" were missed. Matching is now case-insensitive.
- **Fixed:** `saveAttachmentsToDrive.gs` crashed if a target folder didn't exist. Missing folders are now created automatically.
- **Changed:** `gmail_to_drive.gs` processes up to 100 threads per run, to stay within Apps Script time limits.
- **Changed:** inline images are no longer saved as attachments.
