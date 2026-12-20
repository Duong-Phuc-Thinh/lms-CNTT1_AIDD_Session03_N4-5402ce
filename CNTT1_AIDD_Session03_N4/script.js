// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Hai yêu cầu của Nam ở Lesson 02 (minh họa), để chạy thử: node script.js
const draftRequest = `Thêm phần việc sắp đến hạn vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ.
Chỉ tính việc chưa xong, hạn từ thứ Bảy đến hết thứ Hai.
Mỗi dòng ghi tên việc, người phụ trách và ngày hạn.`;
const framedRequest = `Mục tiêu: Thêm phần "Sắp đến hạn" vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ. Chỉ tính việc chưa xong,
hạn từ thứ Bảy 12/12 đến hết thứ Hai 14/12; mỗi dòng: tên việc ·
người phụ trách · ngày hạn.
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo vào bảng
tính; bảng tính đọc số sau dấu hai chấm ở các dòng Tổng số việc,
Đã xong, Quá hạn.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên bốn dòng đầu (bảng tính
đọc chúng). Không sửa test/report.test.js, không cài thêm gói.
Tiêu chí hoàn thành:
- node src/app.js 2026-12-11: phần "Sắp đến hạn" đúng một dòng
  "- Chuẩn bị demo · Bình · 14/12"; bốn dòng đầu vẫn là "Báo cáo tuần
  đến 11/12/2026", "Tổng số việc: 7", "Đã xong: 1", "Quá hạn: 4".
- npm test: # pass 4, # fail 0.
- git status --short test/: không in gì.`;
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Soát yêu cầu theo khung bốn phần =====
// reviewRequest(text)
//   Đầu vào: text - đoạn yêu cầu, mỗi phần bắt đầu bằng nhãn ở đầu dòng ("Mục tiêu:", "Bối cảnh:", ...).
//   Đầu ra:  { missing, weak, ready } theo quy tắc trong đề.
function reviewRequest(text) {
  const labels = ['Mục tiêu', 'Bối cảnh', 'Ràng buộc', 'Tiêu chí hoàn thành'];
  const sections = {};
  labels.forEach(l => sections[l] = '');

  const regex = /(Mục tiêu:|Bối cảnh:|Ràng buộc:|Tiêu chí hoàn thành:)/;
  const parts = text.split(regex);

  let currentLabel = null;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (labels.map(l => l + ':').includes(part)) {
      currentLabel = part.replace(':', '');
    } else if (currentLabel) {
      sections[currentLabel] = part.trim();
    }
  }

  const missing = [];
  const weak = [];

  labels.forEach(l => {
    if (!sections[l] || sections[l].length === 0) {
      missing.push(l);
    }
  });

  if (!missing.includes('Mục tiêu') && !sections['Mục tiêu'].toLowerCase().includes('để')) {
    weak.push('Mục tiêu');
  }

  if (!missing.includes('Ràng buộc')) {
    const rb = sections['Ràng buộc'];
    const hasFile = rb.includes('.js') || rb.includes('.json');
    const hasBadWords = rb.includes('linh tinh') || rb.includes('cẩn thận') || rb.includes('cho đẹp');
    if (!hasFile || hasBadWords) {
      weak.push('Ràng buộc');
    }
  }

  if (!missing.includes('Tiêu chí hoàn thành')) {
    const tc = sections['Tiêu chí hoàn thành'];
    const lines = tc.split('\n');
    const hasCommand = lines.some(line => line.trim().startsWith('- node ') || line.trim().startsWith('- npm ') || line.trim().startsWith('- git '));
    const hasBareCommand = lines.some(line => line.trim().startsWith('node ') || line.trim().startsWith('npm ') || line.trim().startsWith('git '));
    if (!hasCommand || hasBareCommand) {
      weak.push('Tiêu chí hoàn thành');
    }
  }

  return { missing, weak, ready: missing.length === 0 && weak.length === 0 };
}

module.exports = { draftRequest, framedRequest, reviewRequest };

if (require.main === module) {
  console.log(reviewRequest(draftRequest));
  console.log(reviewRequest(framedRequest));
}
