# Gmail to Google Drive Organizer

This automation script uses Google Apps Script to scan Gmail for incoming emails with attachments and automatically save them to organized Google Drive folders by category (e.g., invoices, receipts, resumes).

## 📦 Features
- Scans Gmail for messages with attachments
- Categorizes files by keywords in the subject line (not case-sensitive)
- Saves attachments into matching Google Drive folders, creating any missing folders
- Labels processed emails `Saved-to-Drive` so nothing is saved twice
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

## 🛠️ Recent Updates (November 2026)
- **Fixed:** both scripts saved the same attachments again on every run. Processed threads are now labeled `Saved-to-Drive` and skipped next time.
- **Fixed:** `gmail_to_drive.gs` matched keywords case-sensitively, so subjects like "your receipt" were missed. Matching is now case-insensitive.
- **Fixed:** `saveAttachmentsToDrive.gs` crashed if a target folder didn't exist. Missing folders are now created automatically.
- **Changed:** `gmail_to_drive.gs` processes up to 100 threads per run, to stay within Apps Script time limits.
- **Changed:** inline images are no longer saved as attachments.
