// ============================================================
// LAB 05 - BÀI 1: TẠO CATEGORY BẰNG FUNCTION CONSTRUCTOR
// ============================================================

// Hàm khởi tạo (function constructor) cho danh mục sản phẩm.
// Quy ước: tên hàm constructor viết hoa chữ cái đầu.
function Category(id, name) {
  // Kiểm tra dữ liệu đầu vào để tránh tạo danh mục rỗng
  if (!id || !name || String(name).trim() === "") {
    throw new Error("Category: id và name không được để trống");
  }

  // this đại diện cho đối tượng đang được tạo
  this.id = id;
  this.name = String(name).trim();
}

// Phương thức info(): trả về thông tin danh mục.
// Đặt trên prototype để mọi đối tượng dùng chung, tiết kiệm bộ nhớ.
Category.prototype.info = function () {
  return "Danh mục [" + this.id + "] - " + this.name;
};

// ===== Các phương thức bổ sung (theo yêu cầu Bài 4) =====

// Đổi tên danh mục (có kiểm tra dữ liệu)
Category.prototype.rename = function (newName) {
  if (!newName || typeof newName !== "string" || newName.trim() === "") {
    throw new Error("Tên danh mục mới không hợp lệ");
  }
  this.name = newName.trim();
  return this;
};

// Kiểm tra danh mục có chứa từ khóa tìm kiếm hay không
Category.prototype.matches = function (keyword) {
  if (!keyword) return false;
  return this.name.toLowerCase().includes(String(keyword).toLowerCase().trim());
};

// Chuyển đối tượng thành dữ liệu JSON đơn giản
Category.prototype.toJSON = function () {
  return { id: this.id, name: this.name };
};

// Ghi đè toString() để khi in đối tượng hiển thị đẹp hơn
Category.prototype.toString = function () {
  return this.info();
};

// ==================== CHẠY THỬ ====================
console.log("===== BÀI 1: CATEGORY =====");

// Khởi tạo ít nhất 2 đối tượng Category để minh họa
const cat1 = new Category("C01", "Điện thoại");
const cat2 = new Category("C02", "Laptop");

// Gọi phương thức info()
console.log(cat1.info());
console.log(cat2.info());

// In trực tiếp bằng toString()
console.log("In bằng toString():", cat2.toString());

// Kiểm tra tìm kiếm theo tên
console.log("Danh mục C02 chứa 'lap'?", cat2.matches("lap"));
console.log("Danh mục C01 chứa 'lap'?", cat1.matches("lap"));

// Đổi tên danh mục
cat2.rename("Laptop - Máy tính xách tay");
console.log("Sau khi đổi tên:", cat2.info());

// Chuyển sang JSON
console.log("Dữ liệu JSON của C01:", JSON.stringify(cat1));

// Kiểm tra trường hợp lỗi
console.log("\n--- Kiểm tra lỗi ---");
try {
  new Category("", "Không có mã");
} catch (error) {
  console.log("Lỗi:", error.message);
}

try {
  cat1.rename("   ");
} catch (error) {
  console.log("Lỗi:", error.message);
}
