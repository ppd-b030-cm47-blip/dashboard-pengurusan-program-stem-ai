const SHEET_NAME = "Laporan Program";
const SPREADSHEET_ID = "1oq7puD6a84A42CG8RMRGkocihODtYu-hdu9Y2P1Ikpw";

function doPost(e) {
  const sheet = getOrCreateSheet();
  const payload = JSON.parse(e.postData.contents || "{}");
  const headers = [
    "Dihantar Pada",
    "Nama",
    "Sekolah",
    "Kod Sekolah",
    "Peringkat Pelaksanaan",
    "Nama PPD",
    "Daerah",
    "Tajuk Bengkel",
    "Bilangan Peserta",
    "Sasaran Peserta",
    "Tarikh Pelaksanaan",
    "Masa Pelaksanaan",
    "Kekuatan Program",
    "Kelemahan Program",
    "Cadangan Penambahbaikan",
    "Catatan Ringkas",
    "Gambar Program",
  ];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  sheet.appendRow([
    payload.dihantarPada || new Date().toISOString(),
    payload.nama || "",
    payload.sekolah || "",
    payload.kodSekolah || "",
    payload.peringkatPelaksanaan || "",
    payload.namaPpd || "",
    payload.daerah || "",
    payload.tajukBengkel || "",
    payload.bilanganPeserta || "",
    payload.sasaranPeserta || "",
    payload.tarikhPelaksanaan || "",
    payload.masaPelaksanaan || "",
    payload.kekuatanProgram || "",
    payload.kelemahanProgram || "",
    payload.cadanganPenambahbaikan || "",
    payload.catatan || "",
    payload.gambarProgram || "",
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}
