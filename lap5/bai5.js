// ============================================================
// LAB 05 - BÀI 5: QUẢN LÝ SINH VIÊN
// ============================================================
// Phân tích nghiệp vụ:
// - Mỗi sinh viên có: mã (id), họ tên, tuổi, email, điểm các môn (scores).
// - Cần tính điểm trung bình, xếp loại học lực, hiển thị thông tin,
//   cập nhật điểm, thêm/xóa môn học.
// - Cần một lớp StudentManager để quản lý danh sách sinh viên:
//   thêm, xóa, tìm kiếm, tính điểm trung bình lớp, tìm sinh viên giỏi nhất.

function formatScore(value) {
  return (Math.round(value * 100) / 100).toFixed(2);
}

class Student {
  constructor(id, name, age, email, scores = {}) {
    if (!id || String(id).trim() === "") {
      throw new Error("Mã sinh viên không được để trống");
    }
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("Họ tên không được để trống");
    }
    if (!Number.isInteger(age) || age < 16 || age > 100) {
      throw new Error("Tuổi phải là số nguyên từ 16 đến 100");
    }
    if (!Student.isValidEmail(email)) {
      throw new Error("Email không hợp lệ");
    }
    if (typeof scores !== "object" || scores === null || Array.isArray(scores)) {
      throw new Error("Danh sách điểm phải là một đối tượng");
    }

    this.id = String(id).trim();
    this.name = name.trim();
    this.age = age;
    this.email = email;
    this.scores = {};

    // Dùng updateScore để kiểm tra từng đầu điểm ngay khi khởi tạo
    const self = this;
    Object.keys(scores).forEach(function (subject) {
      self.updateScore(subject, scores[subject]);
    });
  }

  // Kiểm tra định dạng email bằng biểu thức chính quy (regex)
  static isValidEmail(email) {
    return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Cập nhật điểm một môn (thêm mới hoặc ghi đè điểm cũ)
  updateScore(subject, score) {
    if (!subject || typeof subject !== "string" || subject.trim() === "") {
      throw new Error("Tên môn học không được để trống");
    }
    if (typeof score !== "number" || Number.isNaN(score) || score < 0 || score > 10) {
      throw new Error("Điểm phải là số từ 0 đến 10");
    }
    this.scores[subject.trim()] = score;
    return this;
  }

  // Xóa điểm của một môn
  removeScore(subject) {
    const name = String(subject).trim();
    if (!(name in this.scores)) {
      throw new Error("Không tìm thấy môn học '" + subject + "'");
    }
    delete this.scores[name];
    return this;
  }

  // Đếm số môn đã có điểm
  getScoreCount() {
    return Object.keys(this.scores).length;
  }

  // Tính điểm trung bình cộng của các môn
  getAverage() {
    const subjects = Object.keys(this.scores);
    if (subjects.length === 0) {
      return 0;
    }

    const total = subjects.reduce((sum, subject) => {
      return sum + this.scores[subject];
    }, 0);

    // Làm tròn 2 chữ số thập phân
    return Math.round((total / subjects.length) * 100) / 100;
  }

  // Xếp loại học lực dựa trên điểm trung bình
  getRank() {
    const average = this.getAverage();
    if (average >= 9) return "Xuất sắc";
    if (average >= 8) return "Giỏi";
    if (average >= 6.5) return "Khá";
    if (average >= 5) return "Trung bình";
    return "Yếu";
  }

  // Sinh viên đã qua môn hay chưa (điểm trung bình >= 5)
  isPassed() {
    return this.getAverage() >= 5;
  }

  // Lấy môn có điểm cao nhất
  getHighestScore() {
    const subjects = Object.keys(this.scores);
    if (subjects.length === 0) return null;

    let bestSubject = subjects[0];
    subjects.forEach((subject) => {
      if (this.scores[subject] > this.scores[bestSubject]) {
        bestSubject = subject;
      }
    });

    return { subject: bestSubject, score: this.scores[bestSubject] };
  }

  // Hiển thị thông tin sinh viên
  getInfo() {
    const scoreLines = Object.keys(this.scores)
      .map(function (subject) {
        return subject + ": " + formatScore(this.scores[subject]);
      }, this)
      .join(", ");

    return [
      "----------------------------------------",
      "Mã SV     : " + this.id,
      "Họ tên    : " + this.name,
      "Tuổi      : " + this.age,
      "Email     : " + this.email,
      "Điểm      : " + (scoreLines || "Chưa có điểm"),
      "Trung bình: " + formatScore(this.getAverage()),
      "Học lực   : " + this.getRank(),
      "Qua môn   : " + (this.isPassed() ? "Có" : "Không")
    ].join("\n");
  }

  // Chuyển sang dữ liệu JSON đơn giản
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      age: this.age,
      email: this.email,
      scores: this.scores,
      average: this.getAverage(),
      rank: this.getRank()
    };
  }
}

// ============================================================
// CLASS STUDENTMANAGER: QUẢN LÝ DANH SÁCH SINH VIÊN
// ============================================================
class StudentManager {
  constructor() {
    this.students = [];
  }

  // Thêm sinh viên (không cho trùng mã)
  addStudent(student) {
    if (!(student instanceof Student)) {
      throw new Error("Đối tượng thêm vào phải là Student");
    }
    if (this.findById(student.id)) {
      throw new Error("Mã sinh viên '" + student.id + "' đã tồn tại");
    }
    this.students.push(student);
    return this;
  }

  // Tìm sinh viên theo mã
  findById(id) {
    return this.students.find(function (student) {
      return student.id === String(id).trim();
    });
  }

  // Xóa sinh viên theo mã
  removeStudent(id) {
    const index = this.students.findIndex(function (student) {
      return student.id === String(id).trim();
    });
    if (index === -1) {
      throw new Error("Không tìm thấy sinh viên có mã '" + id + "'");
    }
    return this.students.splice(index, 1)[0];
  }

  // Cập nhật điểm cho một sinh viên
  updateStudentScore(id, subject, score) {
    const student = this.findById(id);
    if (!student) {
      throw new Error("Không tìm thấy sinh viên có mã '" + id + "'");
    }
    student.updateScore(subject, score);
    return this;
  }

  // Điểm trung bình của cả lớp
  getClassAverage() {
    if (this.students.length === 0) return 0;
    const total = this.students.reduce(function (sum, student) {
      return sum + student.getAverage();
    }, 0);
    return Math.round((total / this.students.length) * 100) / 100;
  }

  // Sinh viên có điểm trung bình cao nhất
  getTopStudent() {
    if (this.students.length === 0) return null;
    return this.students.reduce(function (top, student) {
      return student.getAverage() > top.getAverage() ? student : top;
    });
  }

  // Lọc sinh viên theo xếp loại học lực
  getStudentsByRank(rank) {
    return this.students.filter(function (student) {
      return student.getRank() === rank;
    });
  }

  // Hiển thị danh sách sinh viên
  getInfo() {
    if (this.students.length === 0) {
      return ["Danh sách sinh viên đang trống."];
    }
    return this.students.map(function (student, index) {
      return (
        (index + 1) + ". " + student.id + " - " + student.name +
        " | TB: " + formatScore(student.getAverage()) +
        " | Học lực: " + student.getRank()
      );
    });
  }
}

// ==================== CHẠY THỬ ====================
console.log("===== BÀI 5: QUẢN LÝ SINH VIÊN =====");

// Tạo dữ liệu mẫu
const sv1 = new Student("SV001", "Nguyễn Văn An", 20, "an.nguyen@example.com", {
  "Toán": 8.5,
  "Lý": 7.5,
  "Hóa": 9
});

const sv2 = new Student("SV002", "Trần Thị Bình", 19, "binh.tran@example.com", {
  "Toán": 7,
  "Lý": 6.5,
  "Hóa": 7.5
});

const sv3 = new Student("SV003", "Lê Văn Cường", 21, "cuong.le@example.com", {
  "Toán": 9.5,
  "Lý": 9,
  "Hóa": 9.5
});

// Hiển thị thông tin từng sinh viên
console.log(sv1.getInfo());
console.log(sv2.getInfo());
console.log(sv3.getInfo());

// Các phương thức riêng của Student
console.log("\n--- Phương thức của Student ---");
console.log("Điểm TB của An:", formatScore(sv1.getAverage()));
console.log("Xếp loại của An:", sv1.getRank());
console.log("An qua môn?", sv1.isPassed());
console.log("Số môn của An:", sv1.getScoreCount());
const highest = sv1.getHighestScore();
console.log("Môn cao nhất của An:", highest.subject, "-", formatScore(highest.score));

// Cập nhật điểm
sv1.updateScore("Toán", 9.5);          // cập nhật môn đã có
sv1.updateScore("Tin học", 8);          // thêm môn mới
console.log("\nSau khi cập nhật điểm An:");
console.log(sv1.getInfo());

// Xóa điểm một môn
sv1.removeScore("Lý");
console.log("\nSau khi xóa môn Lý của An:");
console.log(sv1.getInfo());

// Sử dụng StudentManager
console.log("\n--- StudentManager ---");
const manager = new StudentManager();
manager.addStudent(sv1);
manager.addStudent(sv2);
manager.addStudent(sv3);

console.log("Danh sách sinh viên:");
manager.getInfo().forEach(function (line) {
  console.log(line);
});

console.log("\nĐiểm TB cả lớp:", formatScore(manager.getClassAverage()));

const topStudent = manager.getTopStudent();
console.log("Sinh viên giỏi nhất:", topStudent.name, "-", formatScore(topStudent.getAverage()));

const gioiStudents = manager.getStudentsByRank("Giỏi");
console.log(
  "Sinh viên xếp loại Giỏi:",
  gioiStudents.map(function (student) { return student.name; }).join(", ")
);

const found = manager.findById("SV002");
console.log("Tìm SV002:", found ? found.name : "Không tìm thấy");

manager.updateStudentScore("SV002", "Lý", 9);
console.log("Sau khi cập nhật điểm Lý của Bình, TB mới:", formatScore(sv2.getAverage()));

const removedStudent = manager.removeStudent("SV003");
console.log("Đã xóa:", removedStudent.name);
console.log("Số sinh viên còn lại:", manager.students.length);

// Kiểm tra các trường hợp lỗi
console.log("\n--- Kiểm tra lỗi ---");
const errorCases = [
  function () { return new Student("SV004", "Email sai", 20, "email-sai", {}); },
  function () { return new Student("SV005", "Tuổi sai", 15, "tuoi@example.com", {}); },
  function () { return sv2.updateScore("Toán", 11); },
  function () { return sv2.updateScore("", 8); },
  function () { return sv2.removeScore("Môn không tồn tại"); },
  function () { return manager.addStudent(sv2); },
  function () { return manager.removeStudent("SV999"); }
];

errorCases.forEach(function (fn, index) {
  try {
    fn();
  } catch (error) {
    console.log("Lỗi " + (index + 1) + ": " + error.message);
  }
});

// In JSON của một sinh viên
console.log("\nJSON của An:", JSON.stringify(sv1));
