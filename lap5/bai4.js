// ============================================================
// LAB 05 - BÀI 4: BỔ SUNG PHƯƠNG THỨC CHO CÁC CLASS
// ============================================================
// Phân tích và bổ sung các phương thức cần thiết:
// - Category: rename(), matches(), toJSON(), toString()
// - Product : changePrice(), hasEnoughStock(), comparePrice(), toJSON()
// - Cart    : findItem(), getTotalQuantity(), isEmpty(), clear(),
//             getMostExpensiveItem()
// File này gộp cả 3 class để chạy thử các phương thức bổ sung.

function formatVND(value) {
  return value.toLocaleString("vi-VN") + "đ";
}

// ---------------------- CATEGORY ----------------------
function Category(id, name) {
  if (!id || !name || String(name).trim() === "") {
    throw new Error("Category: id và name không được để trống");
  }
  this.id = id;
  this.name = String(name).trim();
}

Category.prototype.info = function () {
  return "Danh mục [" + this.id + "] - " + this.name;
};

Category.prototype.rename = function (newName) {
  if (!newName || typeof newName !== "string" || newName.trim() === "") {
    throw new Error("Tên danh mục mới không hợp lệ");
  }
  this.name = newName.trim();
  return this;
};

Category.prototype.matches = function (keyword) {
  if (!keyword) return false;
  return this.name.toLowerCase().includes(String(keyword).toLowerCase().trim());
};

Category.prototype.toJSON = function () {
  return { id: this.id, name: this.name };
};

Category.prototype.toString = function () {
  return this.info();
};

// ---------------------- PRODUCT ----------------------
class Product {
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

  getDiscountedPrice(percent) {
    if (typeof percent !== "number" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Phần trăm giảm giá phải từ 0 đến 100");
    }
    return Math.round(this.price * (1 - percent / 100));
  }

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

  isInStock() {
    return this.quantity > 0;
  }

  totalValue() {
    return this.price * this.quantity;
  }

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

  // ===== Phương thức bổ sung =====
  changePrice(newPrice) {
    if (typeof newPrice !== "number" || !Number.isFinite(newPrice) || newPrice < 0) {
      throw new Error("Giá mới phải là số >= 0");
    }
    this.price = newPrice;
    return this;
  }

  hasEnoughStock(quantityNeeded) {
    if (!Number.isInteger(quantityNeeded) || quantityNeeded <= 0) {
      throw new Error("Số lượng cần kiểm tra phải là số nguyên dương");
    }
    return this.quantity >= quantityNeeded;
  }

  comparePrice(otherProduct) {
    if (!(otherProduct instanceof Product)) {
      throw new Error("Đối tượng so sánh phải là Product");
    }
    return this.price - otherProduct.price;
  }

  toJSON() {
    return {
      name: this.name,
      price: this.price,
      description: this.description,
      quantity: this.quantity
    };
  }
}

// ---------------------- CART ----------------------
class Cart {
  constructor(owner = "Khách hàng") {
    this.owner = owner;
    this.items = [];
  }

  // ===== Phương thức bổ sung: tìm dòng hàng theo tên =====
  findItem(productName) {
    const keyword = String(productName).toLowerCase().trim();
    return this.items.find(function (item) {
      return item.product.name.toLowerCase() === keyword;
    });
  }

  addProduct(product, qty = 1) {
    if (!(product instanceof Product)) {
      throw new Error("Sản phẩm không hợp lệ");
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error("Số lượng thêm vào phải là số nguyên dương");
    }
    if (product.quantity < qty) {
      throw new Error("Không đủ hàng trong kho (còn " + product.quantity + ")");
    }

    const existingItem = this.findItem(product.name);
    if (existingItem) {
      const newQuantity = existingItem.quantity + qty;
      if (newQuantity > product.quantity) {
        throw new Error(
          "Tổng số lượng trong giỏ vượt quá tồn kho (còn " + product.quantity + ")"
        );
      }
      existingItem.quantity = newQuantity;
    } else {
      this.items.push({ product: product, quantity: qty });
    }
    return this;
  }

  removeProduct(productName) {
    const index = this.items.findIndex(function (item) {
      return item.product.name.toLowerCase() === String(productName).toLowerCase().trim();
    });
    if (index === -1) {
      throw new Error("Không tìm thấy sản phẩm '" + productName + "' trong giỏ hàng");
    }
    return this.items.splice(index, 1)[0];
  }

  updateProductQuantity(productName, qty) {
    const item = this.findItem(productName);
    if (!item) {
      throw new Error("Không tìm thấy sản phẩm '" + productName + "' trong giỏ hàng");
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error("Số lượng mới phải là số nguyên dương");
    }
    if (qty > item.product.quantity) {
      throw new Error("Số lượng mua vượt quá tồn kho (còn " + item.product.quantity + ")");
    }
    item.quantity = qty;
    return this;
  }

  getTotal() {
    return this.items.reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
  }

  getCartInfo() {
    if (this.items.length === 0) {
      return ["Giỏ hàng đang trống."];
    }
    return this.items.map(function (item, index) {
      const lineTotal = item.product.price * item.quantity;
      return (
        (index + 1) + ". " + item.product.name +
        " | Đơn giá: " + formatVND(item.product.price) +
        " | SL: " + item.quantity +
        " | Thành tiền: " + formatVND(lineTotal)
      );
    });
  }

  // ===== Phương thức bổ sung =====
  getTotalQuantity() {
    return this.items.reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  clear() {
    this.items = [];
    return this;
  }

  getMostExpensiveItem() {
    if (this.isEmpty()) return null;
    return this.items.reduce(function (maxItem, item) {
      const itemTotal = item.product.price * item.quantity;
      const maxTotal = maxItem.product.price * maxItem.quantity;
      return itemTotal > maxTotal ? item : maxItem;
    });
  }
}

// ==================== CHẠY THỬ ====================
console.log("===== BÀI 4: CÁC PHƯƠNG THỨC BỔ SUNG =====");

// --- Category ---
console.log("\n[Category]");
const category = new Category("C01", "Điện thoại");
console.log("Ban đầu:", category.info());
category.rename("Điện thoại thông minh");
console.log("Sau rename:", category.info());
console.log("matches('thông minh')?", category.matches("thông minh"));
console.log("toJSON:", JSON.stringify(category));
console.log("toString:", category.toString());

// --- Product ---
console.log("\n[Product]");
const p1 = new Product("iPhone 15", 25000000, "Điện thoại Apple 128GB", 10);
const p2 = new Product("Samsung Galaxy S24", 20000000, "Điện thoại Samsung", 8);

console.log("Trước khi đổi giá:", p1.getInfo());
p1.changePrice(24000000);
console.log("Sau khi đổi giá:", formatVND(p1.price));
console.log("Có đủ 10 cái?", p1.hasEnoughStock(10));
console.log("Có đủ 20 cái?", p1.hasEnoughStock(20));
console.log("Chênh lệch giá (iPhone - Samsung):", formatVND(p1.comparePrice(p2)));
console.log("toJSON:", JSON.stringify(p1));

// --- Cart ---
console.log("\n[Cart]");
const cart = new Cart("Trần Thị Bình");
cart.addProduct(p1, 2);
cart.addProduct(p2, 3);

console.log("Giỏ hàng trống?", cart.isEmpty());
console.log("Số loại sản phẩm:", cart.items.length);
console.log("Tổng số lượng:", cart.getTotalQuantity());
console.log("Tìm 'iphone 15':", cart.findItem("iphone 15") ? "Có" : "Không");

const mostExpensive = cart.getMostExpensiveItem();
console.log("Sản phẩm đắt nhất:", mostExpensive.product.name);

console.log("\nChi tiết giỏ hàng:");
cart.getCartInfo().forEach(function (line) {
  console.log(line);
});
console.log("Tổng tiền:", formatVND(cart.getTotal()));

// Xóa toàn bộ giỏ
cart.clear();
console.log("\nSau clear() - giỏ trống?", cart.isEmpty());
console.log(cart.getCartInfo()[0]);

// --- Kiểm tra lỗi ---
console.log("\n--- Kiểm tra lỗi ---");
try {
  p1.hasEnoughStock(0);
} catch (error) {
  console.log("Lỗi hasEnoughStock:", error.message);
}

try {
  p1.comparePrice({ name: "Không phải Product" });
} catch (error) {
  console.log("Lỗi comparePrice:", error.message);
}
