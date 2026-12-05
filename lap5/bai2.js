// ============================================================
// LAB 05 - BÀI 2: TẠO CLASS PRODUCT
// ============================================================

// Hàm tiện ích: định dạng tiền theo kiểu Việt Nam
// Ví dụ: 25000000 -> "25.000.000đ"
function formatVND(value) {
  return value.toLocaleString("vi-VN") + "đ";
}

class Product {
  // Hàm khởi tạo: kiểm tra dữ liệu ngay khi tạo đối tượng
  constructor(name, price, description = "", quantity = 0) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("Tên sản phẩm không được để trống");
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      throw new Error("Giá sản phẩm phải là số >= 0");
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error("Số lượng phải là số nguyên >= 0");
    }

    this.name = name.trim();
    this.price = price;
    this.description = description;
    this.quantity = quantity;
  }

  // Tính giá sau khi giảm giá percent (%)
  getDiscountedPrice(percent) {
    if (typeof percent !== "number" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Phần trăm giảm giá phải từ 0 đến 100");
    }
    return Math.round(this.price * (1 - percent / 100));
  }

  // Tăng (amount > 0) hoặc giảm (amount < 0) số lượng sản phẩm
  updateQuantity(amount) {
    if (!Number.isInteger(amount)) {
      throw new Error("Số lượng thay đổi phải là số nguyên");
    }
    const newQuantity = this.quantity + amount;
    if (newQuantity < 0) {
      throw new Error("Số lượng sau khi cập nhật không được âm");
    }
    this.quantity = newQuantity;
    return this.quantity;
  }

  // Kiểm tra sản phẩm còn hàng hay không
  isInStock() {
    return this.quantity > 0;
  }

  // Tổng giá trị tồn kho = price * quantity
  totalValue() {
    return this.price * this.quantity;
  }

  // Trả về thông tin chi tiết sản phẩm
  getInfo() {
    return [
      "--- THÔNG TIN SẢN PHẨM ---",
      "Tên: " + this.name,
      "Mô tả: " + (this.description || "Không có"),
      "Giá: " + formatVND(this.price),
      "Số lượng: " + this.quantity,
      "Trạng thái: " + (this.isInStock() ? "Còn hàng" : "Hết hàng"),
      "Tổng giá trị tồn kho: " + formatVND(this.totalValue())
    ].join("\n");
  }

  // ===== Các phương thức bổ sung (theo yêu cầu Bài 4) =====

  // Cập nhật giá mới cho sản phẩm
  changePrice(newPrice) {
    if (typeof newPrice !== "number" || !Number.isFinite(newPrice) || newPrice < 0) {
      throw new Error("Giá mới phải là số >= 0");
    }
    this.price = newPrice;
    return this;
  }

  // Kiểm tra có đủ số lượng để bán/mua hay không
  hasEnoughStock(quantityNeeded) {
    if (!Number.isInteger(quantityNeeded) || quantityNeeded <= 0) {
      throw new Error("Số lượng cần kiểm tra phải là số nguyên dương");
    }
    return this.quantity >= quantityNeeded;
  }

  // So sánh giá với sản phẩm khác
  // > 0: đắt hơn, < 0: rẻ hơn, = 0: bằng giá
  comparePrice(otherProduct) {
    if (!(otherProduct instanceof Product)) {
      throw new Error("Đối tượng so sánh phải là Product");
    }
    return this.price - otherProduct.price;
  }

  // Chuyển đối tượng thành dữ liệu JSON đơn giản
  toJSON() {
    return {
      name: this.name,
      price: this.price,
      description: this.description,
      quantity: this.quantity
    };
  }
}

// ==================== CHẠY THỬ ====================
console.log("===== BÀI 2: PRODUCT =====");

// Tạo dữ liệu mẫu
const phone = new Product("iPhone 15", 25000000, "Điện thoại Apple 128GB", 10);
const laptop = new Product("Dell XPS 13", 30000000, "Laptop văn phòng cao cấp", 5);

// Hiển thị thông tin chi tiết
console.log(phone.getInfo());

// Tính giá sau khi giảm giá
console.log("\nGiá iPhone sau giảm 10%:", formatVND(phone.getDiscountedPrice(10)));
console.log("Giá Laptop sau giảm 20%:", formatVND(laptop.getDiscountedPrice(20)));

// Cập nhật số lượng
console.log("\nCập nhật iPhone -3 -> số lượng mới:", phone.updateQuantity(-3));
console.log("Cập nhật Laptop +5 -> số lượng mới:", laptop.updateQuantity(5));

// Kiểm tra còn hàng và tổng giá trị tồn kho
console.log("iPhone còn hàng?", phone.isInStock());
console.log("Tổng giá trị tồn kho iPhone:", formatVND(phone.totalValue()));
console.log("Tổng giá trị tồn kho Laptop:", formatVND(laptop.totalValue()));

// Các phương thức bổ sung
console.log("\n--- Phương thức bổ sung ---");
laptop.changePrice(28000000);
console.log("Giá Laptop sau khi đổi:", formatVND(laptop.price));
console.log("Laptop có đủ 5 cái?", laptop.hasEnoughStock(5));
console.log("Laptop có đủ 20 cái?", laptop.hasEnoughStock(20));
console.log("Chênh lệch giá (Laptop - iPhone):", formatVND(laptop.comparePrice(phone)));
console.log("JSON của iPhone:", JSON.stringify(phone));

// Kiểm tra các trường hợp lỗi
console.log("\n--- Kiểm tra lỗi ---");
const errorCases = [
  function () { return new Product("", 1000); },
  function () { return new Product("Lỗi giá", -5000); },
  function () { return new Product("Lỗi số lượng", 1000, "", -1); },
  function () { return phone.getDiscountedPrice(120); },
  function () { return phone.updateQuantity(-100); }
];

errorCases.forEach(function (fn, index) {
  try {
    fn();
  } catch (error) {
    console.log("Lỗi " + (index + 1) + ": " + error.message);
  }
});
