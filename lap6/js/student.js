/* ============================================================
   BÀI 1 - CỬA SỔ THÔNG TIN SINH VIÊN (BOM: window.open, screen)
   ============================================================ */

// Sinh viên có thể sửa thông tin mẫu tại đây
const STUDENT_INFO = {
  id: "PH12345",
  name: "Nguyễn Văn An",
  major: "Công nghệ thông tin",
  className: "WD18301"
};

function openStudentWindow() {
  const width = 600;
  const height = 400;

  // Căn giữa cửa sổ dựa trên kích thước màn hình
  const left = Math.max(0, Math.round((screen.width - width) / 2));
  const top = Math.max(0, Math.round((screen.height - height) / 2));

  const features =
    "width=" + width +
    ",height=" + height +
    ",left=" + left +
    ",top=" + top +
    ",resizable=yes,scrollbars=yes";

  const popup = window.open("", "studentInfoWindow", features);

  // Trường hợp trình duyệt chặn popup
  if (!popup) {
    window.alert("Trình duyệt đang chặn cửa sổ popup. Hãy cho phép popup rồi thử lại.");
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>Thông tin sinh viên</title>
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 18px;
          font-family: "Segoe UI", Roboto, Arial, sans-serif;
          color: #30241d;
          background:
            radial-gradient(circle at 85% 10%, rgba(217,164,65,.3), transparent 35%),
            linear-gradient(135deg, #2a170f, #5a3a24);
        }
        .card {
          width: 100%;
          max-width: 470px;
          padding: 24px 26px;
          border-radius: 20px;
          background: #fffdf8;
          box-shadow: 0 22px 50px rgba(0,0,0,.28);
          text-align: center;
          border: 1px solid #eadfd2;
        }
        .avatar {
          display: grid;
          place-items: center;
          width: 64px;
          height: 64px;
          margin: 0 auto 12px;
          border-radius: 20px;
          background: linear-gradient(135deg, #d9a441, #b97c25);
          color: #fff;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: 1px;
        }
        h1 { margin: 0 0 3px; font-size: 22px; }
        .major { margin: 0 0 16px; color: #857268; font-size: 13px; }
        .info {
          margin: 0 0 18px;
          padding: 0;
          list-style: none;
          text-align: left;
          border-top: 1px solid #eadfd2;
        }
        .info li {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 9px 2px;
          border-bottom: 1px dashed #eadfd2;
          font-size: 13px;
        }
        .info span { color: #857268; }
        .info strong { color: #352016; text-align: right; }
        button {
          width: 100%;
          padding: 11px 18px;
          border: 0;
          border-radius: 11px;
          background: linear-gradient(135deg, #543424, #24130c);
          color: #fff;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: opacity .2s ease, transform .18s ease;
        }
        button:hover { opacity: .92; transform: translateY(-1px); }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="avatar">NA</div>
        <h1>${STUDENT_INFO.name}</h1>
        <p class="major">${STUDENT_INFO.major}</p>
        <ul class="info">
          <li><span>MSSV</span><strong>${STUDENT_INFO.id}</strong></li>
          <li><span>Họ tên</span><strong>${STUDENT_INFO.name}</strong></li>
          <li><span>Ngành học</span><strong>${STUDENT_INFO.major}</strong></li>
          <li><span>Lớp học</span><strong>${STUDENT_INFO.className}</strong></li>
        </ul>
        <button type="button" onclick="window.close()">Đóng cửa sổ</button>
      </div>
    </body>
    </html>
  `;

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
}

function initStudent() {
  const button = document.getElementById("openStudentInfo");
  if (button) {
    button.addEventListener("click", openStudentWindow);
  }
}

window.Lab06Student = { init: initStudent };
