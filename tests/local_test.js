// Local test for both Apps Script files, with no Google account needed.
// Gmail and Drive are replaced by small in-memory stand-ins loaded with SAMPLE emails,
// then both scripts run one after the other, the way they would in one Apps Script project.
// Run from the repo folder:  node tests/local_test.js
// Exits with code 1 if any check fails.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ---------- SAMPLE data (made up for this test) ----------
const SAMPLE_EMAILS = [
  { subject: 'Invoice #4417 from Acme IT Supply', files: ['acme_invoice_4417.pdf'] },
  { subject: 'Monthly ticket report - November',  files: ['ticket_report_nov.xlsx'] },
  { subject: 'My resume for the help desk role',  files: ['j_rivera_resume.pdf'] },
  { subject: 'Your receipt from Office Depot',    files: ['office_depot_receipt.pdf'] },
  { subject: 'Team lunch photos',                 files: ['lunch.jpg'] }
];

// ---------- In-memory Gmail / Drive stand-ins ----------
function makeFolder(name) {
  return {
    name, files: [], children: [],
    getName() { return this.name; },
    createFile(blob) { this.files.push(blob.name); return blob; },
    createFolder(n) { const f = makeFolder(n); this.children.push(f); return f; },
    getFoldersByName(n) { return iter(this.children.filter(c => c.name === n)); }
  };
}
function iter(list) { let i = 0; return { hasNext: () => i < list.length, next: () => list[i++] }; }

function makeEnvironment() {
  const labels = {};
  const threads = SAMPLE_EMAILS.map(e => ({
    subject: e.subject, labels: [],
    getMessages() { return [{ getSubject: () => e.subject,
      getAttachments: () => e.files.map(name => ({ name })) }]; },
    addLabel(l) { if (!this.labels.includes(l.name)) this.labels.push(l.name); return this; }
  }));
  const myDrive = makeFolder('My Drive');
  const parent = myDrive.createFolder('Gmail Attachments');   // stands in for PARENT_FOLDER_ID
  const GmailApp = {
    getUserLabelByName: n => labels[n] || null,
    createLabel: n => (labels[n] = { name: n }),
    search(query) {   // supports the parts both scripts use: has:attachment, -label:X
      const m = query.match(/-label:(\S+)/);
      return threads.filter(t => !(m && t.labels.includes(m[1])));
    }
  };
  const DriveApp = {
    getFolderById: () => parent,
    getFoldersByName: n => myDrive.getFoldersByName(n),
    createFolder: n => myDrive.createFolder(n)
  };
  return { threads, myDrive, GmailApp, DriveApp };
}

function loadScripts(env, dir) {
  const code = ['gmail_to_drive.gs', 'saveAttachmentsToDrive.gs']
    .map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const ctx = vm.createContext({ GmailApp: env.GmailApp, DriveApp: env.DriveApp, console });
  vm.runInContext(code + '\n;this.run = { organizeGmailAttachments, saveAttachmentsToDrive };', ctx);
  return ctx.run;
}

function allSavedFiles(folder, prefix = '') {
  const here = folder.files.map(f => prefix + folder.name + '/' + f);
  return here.concat(...folder.children.map(c => allSavedFiles(c, prefix + folder.name + '/')));
}

// ---------- Run ----------
const dir = process.argv[2] || path.join(__dirname, '..');
const env = makeEnvironment();
const scripts = loadScripts(env, dir);

console.log('SAMPLE inbox (' + SAMPLE_EMAILS.length + ' test emails with attachments):');
SAMPLE_EMAILS.forEach(e => console.log('  - "' + e.subject + '"  [' + e.files.join(', ') + ']'));

console.log('\nRun 1: organizeGmailAttachments()   (gmail_to_drive.gs)');
scripts.organizeGmailAttachments();
console.log('Run 2: saveAttachmentsToDrive()     (saveAttachmentsToDrive.gs)');
scripts.saveAttachmentsToDrive();
console.log('Run 3: both again, to check nothing is saved twice');
scripts.organizeGmailAttachments();
scripts.saveAttachmentsToDrive();

const saved = allSavedFiles(env.myDrive);
console.log('\nFiles saved in Drive:');
saved.forEach(f => console.log('  ' + f));
console.log('\nLabeled "Saved-to-Drive":');
env.threads.forEach(t => console.log('  [' + (t.labels.length ? 'x' : ' ') + '] ' + t.subject));

const checks = [
  ['Invoice saved exactly once', saved.filter(f => f.endsWith('acme_invoice_4417.pdf')).length === 1],
  ['Report saved by saveAttachmentsToDrive', saved.some(f => f.endsWith('Reports/ticket_report_nov.xlsx'))],
  ['Resume saved by organizeGmailAttachments', saved.some(f => f.endsWith('Resumes/j_rivera_resume.pdf'))],
  ['Receipt saved', saved.some(f => f.endsWith('office_depot_receipt.pdf'))],
  ['No file saved twice', new Set(saved).size === saved.length],
  ['Email with no matching keyword is not labeled', !env.threads[4].labels.length]
];
console.log('\nChecks:');
let failed = 0;
checks.forEach(([name, ok]) => { console.log('  ' + (ok ? 'PASS' : 'FAIL') + '  ' + name); if (!ok) failed++; });
console.log('\n' + (failed ? failed + ' check(s) failed' : 'All ' + checks.length + ' checks passed'));
process.exit(failed ? 1 : 0);
