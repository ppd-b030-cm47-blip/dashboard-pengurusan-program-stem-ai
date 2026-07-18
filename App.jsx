import { useEffect, useMemo, useState } from "react";
import heroImage from "./assets/stem-ai-dashboard-hero.png";

const SPREADSHEET_ID = "1oq7puD6a84A42CG8RMRGkocihODtYu-hdu9Y2P1Ikpw";
const REPORT_SHEET_NAME = "Laporan Program";

const feedbackSlots = [
  "Maklum Balas Slot 1",
  "Maklum Balas Slot 2",
  "Maklum Balas Slot 3",
];

const quickLinks = [
  { id: "pembentangan", label: "Bahan Pembentangan" },
  { id: "modul", label: "Panduan Guru" },
  { id: "kehadiran", label: "Link Kehadiran" },
  { id: "laporan", label: "Laporan Program" },
];

const tabContent = {
  pembentangan: [
    {
      label: "Bahan Pembentangan 1",
      detail: "Slaid Canva untuk taklimat dan permulaan program",
      href: "https://canva.link/7gpjdq3izyxhpvh",
      icon: "P1",
    },
    {
      label: "Bahan Pembentangan 2",
      detail: "Slaid Canva untuk sesi kandungan STEM AI",
      href: "https://canva.link/9x1ad1qbooc674y",
      icon: "P2",
    },
    {
      label: "Bahan Pembentangan 3",
      detail: "Slaid Canva untuk rumusan, eviden dan penutup program",
      href: "https://canva.link/bn9pahs0ovym0t4",
      icon: "P3",
    },
    {
      label: "Gemini Notebook",
      detail: "Bahan pembentangan Canva untuk sesi Gemini Notebook",
      href: "https://canva.link/r0q95r391uhvxjk",
      icon: "P4",
    },
  ],
  modul: [
    { label: "Modul Prompt Engineering", detail: "Bahan latihan untuk membina arahan AI yang jelas dan berkesan", href: "#modul-prompt-engineering", icon: "M1" },
    { label: "Modul Gemini Canvas", detail: "Bahan latihan penggunaan Gemini Canvas untuk aktiviti pembelajaran digital", href: "https://canva.link/bn9pahs0ovym0t4", icon: "M2" },
    { label: "Modul Canva AI", detail: "Bahan latihan reka bentuk dan penghasilan kandungan menggunakan Canva AI", href: "https://docs.google.com/document/d/16fIIpPG7502vR8KeN4eTJyrTg-DJzEqvl760uafTIQo/edit?usp=drive_link", icon: "M3" },
    { label: "Gemini Notebook", detail: "Panduan guru dan bahan sokongan untuk modul Gemini Notebook", href: "https://drive.google.com/drive/folders/1CvFAKsXmqiLxgxMCUyqeKo9Vf0sed1Gg", icon: "M4" },
  ],
  kehadiran: [
    { label: "Semakan Awal Kehadiran", detail: "Pantauan ringkas kehadiran peserta", href: "#semakan-kehadiran-awal", icon: "K1" },
    { label: "Borang Kehadiran Peserta (BPG)", detail: "Rekod kehadiran peserta mengikut daerah dan sesi", href: "https://tinyurl.com/KEHADIRANLATIHANDIGITAL", icon: "K2" },
    {
      label: "Maklum Balas Slot 1",
      detail: "Borang Google Form maklum balas peserta untuk slot pertama program",
      href: "https://docs.google.com/forms/d/1W0JXAZR97u13BxL6SyMG1nBT75ZEhZqu0TbVuvY8_2c/viewform",
      icon: "S1",
    },
    {
      label: "Maklum Balas Slot 2",
      detail: "Borang Google Form maklum balas peserta untuk slot kedua program",
      href: "https://docs.google.com/forms/d/1dn-ik7np531cIgHP5EpUKegPaEepJeE70oUGYZ9yXm4/viewform",
      icon: "S2",
    },
    {
      label: "Maklum Balas Slot 3",
      detail: "Borang Google Form maklum balas peserta untuk slot ketiga program",
      href: "https://docs.google.com/forms/d/1nZeklvbX3JMYGchrfJY_WOPPMSESf839S2IM-5yebis/viewform",
      icon: "S3",
    },
  ],
  laporan: [
    { label: "Isi Laporan Program", detail: "Buka borang laporan program dalam tab baharu untuk guru lengkapkan", href: "/laporan-program.html", icon: "L1" },
    { label: "Folder Eviden Program", detail: "Pautan simpanan gambar, bahan sokongan dan refleksi", href: "#eviden", icon: "L2" },
    { label: "Dashboard Kemajuan Daerah", detail: "Scorecard dan graf status siap laporan", href: "#prestasi", icon: "L3" },
  ],
};

function normalizeKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getField(row, labels) {
  const wanted = labels.map(normalizeKey);
  const key = Object.keys(row).find((item) => wanted.includes(normalizeKey(item)));
  return key ? row[key] : "";
}

function parseSheetResponse(text) {
  const jsonText = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const table = JSON.parse(jsonText).table;
  const headers = table.cols.map((column, index) => column.label || `Kolum ${index + 1}`);

  return table.rows
    .map((row) => {
      const values = row.c || [];
      return headers.reduce((record, header, index) => {
        record[header] = values[index]?.f || values[index]?.v || "";
        return record;
      }, {});
    })
    .filter((row) => Object.values(row).some(Boolean));
}

function useProgramReports() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    const sourceUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(REPORT_SHEET_NAME)}`;

    async function loadReports() {
      try {
        const response = await fetch(sourceUrl, { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Sheet tidak dapat dibaca");
        }
        const text = await response.text();
        const parsedReports = parseSheetResponse(text);
        setReports(parsedReports);
        setStatus(parsedReports.length > 0 ? "ready" : "empty");
      } catch (error) {
        if (!controller.signal.aborted) {
          setReports([]);
          setStatus("blocked");
        }
      }
    }

    loadReports();
    return () => controller.abort();
  }, []);

  return { reports, status };
}

function buildDashboardData(reports, selectedDistrict) {
  const districts = [...new Set(reports.map((row) => getField(row, ["Daerah"])).filter(Boolean))].sort();
  const filteredReports = selectedDistrict === "Semua Daerah"
    ? reports
    : reports.filter((row) => getField(row, ["Daerah"]) === selectedDistrict);

  const schoolCount = new Set(filteredReports.map((row) => getField(row, ["Sekolah"])).filter(Boolean)).size;
  const teacherCount = filteredReports.reduce((total, row) => {
    const value = Number(getField(row, ["Bilangan Peserta", "Bilangan Guru", "Guru Dilatih"])) || 0;
    return total + value;
  }, 0);

  const dateCount = filteredReports.reduce((collection, row) => {
    const date = getField(row, ["Tarikh Pelaksanaan"]);
    if (date) {
      collection[date] = (collection[date] || 0) + 1;
    }
    return collection;
  }, {});

  const districtCount = filteredReports.reduce((collection, row) => {
    const district = getField(row, ["Daerah"]) || "Tanpa Daerah";
    collection[district] = (collection[district] || 0) + 1;
    return collection;
  }, {});

  const districtRows = Object.entries(districtCount)
    .map(([district, total]) => ({ district, total }))
    .sort((a, b) => b.total - a.total);

  const maxDistrictTotal = Math.max(...districtRows.map((row) => row.total), 1);

  const dateRows = Object.entries(dateCount)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return {
    districts,
    filteredReports,
    schoolCount,
    teacherCount,
    workshopCount: filteredReports.length,
    districtRows,
    maxDistrictTotal,
    dateRows,
  };
}

function DashboardKemajuanDaerah({ reports, status, onBack }) {
  const [selectedDistrict, setSelectedDistrict] = useState("Semua Daerah");
  const dashboard = useMemo(
    () => buildDashboardData(reports, selectedDistrict),
    [reports, selectedDistrict],
  );
  const totalForPie = Math.max(dashboard.districtRows.reduce((sum, row) => sum + row.total, 0), 1);
  const pieSegments = dashboard.districtRows.slice(0, 5);
  let pieStart = 0;
  const pieGradient = pieSegments.length
    ? pieSegments.map((row, index) => {
      const size = (row.total / totalForPie) * 100;
      const end = pieStart + size;
      const colors = ["#b91f1f", "#ffc83d", "#f26a2e", "#7c1515", "#f6a400"];
      const segment = `${colors[index % colors.length]} ${pieStart}% ${end}%`;
      pieStart = end;
      return segment;
    }).join(", ")
    : "#d9c7b8 0 100%";

  return (
    <section className="progress-dashboard glass-card" id="prestasi">
      <div className="dashboard-head">
        <div>
          <p className="eyebrow">Dashboard Kemajuan Daerah</p>
          <h2>Prestasi Pelaksanaan Bengkel STEM AI</h2>
        </div>
        <div className="dashboard-tools">
          <label className="district-filter">
            Pilih Daerah
            <select value={selectedDistrict} onChange={(event) => setSelectedDistrict(event.target.value)}>
              <option>Semua Daerah</option>
              {dashboard.districts.map((district) => (
                <option key={district}>{district}</option>
              ))}
            </select>
          </label>
          <button className="home-button" onClick={onBack}>Paparan Utama</button>
        </div>
      </div>

      <div className={`data-status ${status}`}>
        {status === "loading" && "Sedang membaca data laporan daripada Google Sheet..."}
        {status === "empty" && "Belum ada rekod laporan dalam Google Sheet. Data akan muncul selepas guru menghantar laporan program."}
        {status === "blocked" && "Google Sheet belum boleh dibaca terus oleh dashboard. Pastikan sheet boleh diakses atau sambungkan melalui Web App Google Apps Script."}
        {status === "ready" && `Memaparkan ${dashboard.filteredReports.length} rekod laporan program.`}
      </div>

      <div className="score-grid dashboard-score">
        <article className="stat-card glass-card">
          <span>Sekolah Telah Melaksanakan</span>
          <strong>{dashboard.schoolCount || ""}</strong>
          <small>Bilangan sekolah unik berdasarkan laporan guru</small>
        </article>
        <article className="stat-card glass-card">
          <span>Bilangan Bengkel</span>
          <strong>{dashboard.workshopCount || ""}</strong>
          <small>Jumlah laporan pelaksanaan diterima</small>
        </article>
        <article className="stat-card glass-card">
          <span>Guru Menerima Latihan</span>
          <strong>{dashboard.teacherCount || ""}</strong>
          <small>Jumlah bilangan peserta daripada laporan</small>
        </article>
        <article className="stat-card glass-card">
          <span>Tarikh Pelaksanaan</span>
          <strong>{dashboard.dateRows.length || ""}</strong>
          <small>Bilangan tarikh pelaksanaan direkodkan</small>
        </article>
      </div>

      <div className="dashboard-charts">
        <article className="chart-card glass-card">
          <div className="chart-title">
            <p className="eyebrow">Graf Daerah</p>
            <h3>Bilangan Bengkel Mengikut Daerah</h3>
          </div>
          <div className="district-chart-combo">
            <div className="bar-chart">
              {dashboard.districtRows.length ? dashboard.districtRows.map((row) => (
                <div className="bar-row" key={row.district}>
                  <span>{row.district}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(row.total / dashboard.maxDistrictTotal) * 100}%` }} />
                  </div>
                  <strong>{row.total}</strong>
                </div>
              )) : <p className="empty-chart">Menunggu data daerah daripada Google Sheet.</p>}
            </div>
            <div className="pie-panel">
              <p className="eyebrow">Carta Pai</p>
              <h3>Agihan Pelaksanaan Daerah</h3>
              <div className="pie-wrap">
                <div className="pie-chart" style={{ background: `conic-gradient(${pieGradient})` }}>
                  <span>{dashboard.workshopCount || ""}</span>
                </div>
                <div className="pie-legend">
                  {pieSegments.length ? pieSegments.map((row, index) => (
                    <span key={row.district}>
                      <i style={{ background: ["#b91f1f", "#ffc83d", "#f26a2e", "#7c1515", "#f6a400"][index % 5] }} />
                      {row.district} ({row.total})
                    </span>
                  )) : <span>Menunggu data untuk carta pai.</span>}
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="chart-card glass-card date-chart">
          <div className="chart-title">
            <p className="eyebrow">Tarikh Pelaksanaan</p>
            <h3>Rekod Bengkel Mengikut Tarikh</h3>
          </div>
          <div className="date-list">
            {dashboard.dateRows.length ? dashboard.dateRows.map((row) => (
              <div className="date-row" key={row.date}>
                <span>{row.date}</span>
                <strong>{row.total} bengkel</strong>
              </div>
            )) : <p className="empty-chart">Tarikh pelaksanaan akan dipaparkan selepas laporan diterima.</p>}
          </div>
        </article>
      </div>

      <div className="feedback-summary">
        {feedbackSlots.map((slot) => (
          <article className="feedback-card glass-card" key={slot}>
            <p className="eyebrow">{slot}</p>
            <h3>Ringkasan Maklum Balas</h3>
            <p>
              Ringkasan automatik akan dipaparkan apabila data maklum balas slot ini disambungkan ke Google Sheet atau sumber laporan.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState(null);
  const { reports, status } = useProgramReports();
  const selectedTab = quickLinks.find((tab) => tab.id === activeTab) || { label: "Dashboard Kemajuan Daerah" };

  return (
    <main className="dashboard-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Dashboard Pengurusan Program</p>
          <h1 className="glossy-title">Dashboard Pengurusan Program STEM AI</h1>
          <p className="agency-name">Jabatan Pendidikan Negeri Selangor</p>
          <p>
            Satu ruang kerja ringkas untuk jurulatih utama dan urus setia mengakses
            bahan pembentangan, modul latihan, kehadiran dan laporan program.
          </p>
        </div>
        <div className="hero-visual">
          <img src={heroImage} alt="Ilustrasi program latihan STEM AI dengan guru, murid dan paparan data" />
        </div>
      </section>

      {activeTab !== "prestasi" && (
        <section className="main-tab-panel glass-card" id="kandungan">
          <div className="section-head">
            <div>
              <p className="eyebrow panel-title">Akses Utama</p>
            </div>
          </div>
          {!activeTab && (
            <div className="content-tabs" role="tablist" aria-label="Kategori bahan program">
              {quickLinks.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                  aria-selected="false"
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {activeTab && (
            <div className="opened-tab-panel">
              <div className="opened-tab-head">
                <div>
                  <p className="eyebrow">Bahan Dipilih</p>
                  <h2>{selectedTab.label}</h2>
                </div>
                <button className="home-button" onClick={() => setActiveTab(null)}>
                  Paparan Utama
                </button>
              </div>
              <div className="quick-link-grid">
                {tabContent[activeTab].map((link) => (
                  <a
                    className="quick-link"
                    href={link.href}
                    key={link.label}
                    onClick={link.href === "#prestasi" ? (event) => {
                      event.preventDefault();
                      setActiveTab("prestasi");
                    } : undefined}
                    target={link.href.startsWith("http") || link.href.endsWith(".html") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") || link.href.endsWith(".html") ? "noreferrer" : undefined}
                  >
                    <span className="link-icon" aria-hidden="true">{link.icon}</span>
                    <span>
                      <strong>{link.label}</strong>
                      <small>{link.detail}</small>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === "prestasi" && (
        <DashboardKemajuanDaerah reports={reports} status={status} onBack={() => setActiveTab(null)} />
      )}
    </main>
  );
}

export default App;
