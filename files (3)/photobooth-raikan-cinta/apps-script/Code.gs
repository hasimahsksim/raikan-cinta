// Skrip Google Apps Script - simpan gambar JPEG ke folder Drive.
var FOLDER_ID = "1S68kqSia6WLR9QMlKK7jc8UItHaLgXkO";
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var name = String(d.name || "").replace(/[^\w .\-]/g, "");
    if (!/\.jpg$/i.test(name)) return out({ok:false, error:"Hanya JPEG"});
    var bytes = Utilities.base64Decode(d.data);
    if (bytes.length < 4 || bytes[0] !== -1 || bytes[1] !== -40) return out({ok:false, error:"Bukan JPEG"});
    if (bytes.length > 15 * 1024 * 1024) return out({ok:false, error:"Terlalu besar"});
    DriveApp.getFolderById(FOLDER_ID).createFile(Utilities.newBlob(bytes, "image/jpeg", name));
    return out({ok:true});
  } catch (err) { return out({ok:false, error:String(err)}); }
}
function doGet() { return out({ok:true, info:"Photobooth sedia"}); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
