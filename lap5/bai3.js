// ============================================================
// LAB 05 - BÀI 3: TẠO CLASS CART
// ============================================================

// Hàm tiện ích: định dạng tiền theo kiểu Việt Nam
function formatVND(value) {
  return value.toLocaleString("vi-VN") + "đ";
}

// Class Product được khai báo lại để file này chạy độc lập
// (trong thực tế có thể tách sang file riêng và import)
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

  isInStock() {
    return this.quantity > 0;
  }

  totalValue() {
    return this.price * this.quantity;
  }

  getInfo() {
    return this.name + " - " + formatVND(this.price) + " (tồn: " + this.quantity + ")";
  }
}

class Cart {
  constructor(owner = "Khách hàng") {
    this.owner = owner;
    // Mỗi phần tử có dạng: { product: Product, quantity: số lượng mua }
    this.items = [];
  }

  // Tìm một dòng hàng trong giỏ theo tên sản phẩm (không phân biệt hoa/thường)
  findItem(productName) {
    const keyword = String(productName).toLowerCase().trim();
    return this.items.find(function (item) {
      return item.product.name.toLowerCase() === keyword;
    });
  }

  // Thêm sản phẩm vào giỏ hàng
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
      // Nếu sản phẩm đã có trong giỏ thì cộng dồn số lượng
      const newQuantity = existingItem.quantity + qty;
      if (newQuantity > product.quantity) {
        throw new Error(
          "Tổng số lượng trong giỏ vượt quá tồn kho (còn " + product.quantity + ")"
        );
      }
      existingItem.quantity = newQuantity;
    } else {
      // Nếu chưa có thì thêm dòng hàng mới
      this.items.push({ product: product, quantity: qty });
    }

    return this;
  }

  // Xóa sản phẩm khỏi giỏ theo tên
  removeProduct(productName) {
    const index = this.items.findIndex(function (item) {
      return item.product.name.toLowerCase() === String(productName).toLowerCase().trim();
    });

    if (index === -1) {
      throw new Error("Không tìm thấy sản phẩm '" + productName + "' trong giỏ hàng");
    }

    return this.items.splice(index, 1)[0];
  }

  // Cập nhật số lượng mua của một sản phẩm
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

  // Tính tổng tiền của giỏ hàng
  getTotal() {
    return this.items.reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
  }

  // Trả về danh sách sản phẩm trong giỏ dưới dạng mảng chuỗi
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

  // ===== Các phương thức bổ sung (theo yêu cầu Bài 4) =====

  // Tổng số lượng sản phẩm (cộng tất cả các dòng)
  getTotalQuantity() {
    return this.items.reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  // Kiểm tra giỏ hàng có trống hay không
  isEmpty() {
    return this.items.length === 0;
  }

  // Xóa toàn bộ giỏ hàng
  clear() {
    this.items = [];
    return this;
  }

  // Lấy dòng hàng có thành tiền lớn nhất
  getMostExpensiveItem() {
    if (this.isEmpty()) {
      return null;
    }
    return this.items.reduce(function (maxItem, item) {
      const itemTotal = item.product.price * item.quantity;
      const maxTotal = maxItem.product.price * maxItem.quantity;
      return itemTotal > maxTotal ? item : maxItem;
    });
  }
}

// ==================== CHẠY THỬ ====================
console.log("===== BÀI 3: CART =====");

// Tạo dữ liệu mẫu
const p1 = new Product("iPhone 15", 25000000, "Điện thoại Apple 128GB", 10);
const p2 = new Product("Tai nghe AirPods", 5000000, "Tai nghe không dây", 20);
const p3 = new Product("Sạc dự phòng", 500000, "Pin 10000mAh", 15);

// Tạo giỏ hàng
const cart = new Cart("Nguyễn Văn An");

// Thêm sản phẩm (thêm 2 lần cùng sản phẩm để kiểm tra cộng dồn)
cart.addProduct(p1, 1);
cart.addProduct(p2, 2);
cart.addProduct(p1, 1); // iPhone tăng lên 2

console.log("Chủ giỏ hàng:", cart.owner);
console.log("\nDanh sách sản phẩm trong giỏ:");
cart.getCartInfo().forEach(function (line) {
  console.log(line);
});
console.log("Tổng tiền:", formatVND(cart.getTotal()));

// Cập nhật số lượng mua
cart.updateProductQuantity("Tai nghe AirPods", 3);
console.log("\nSau khi cập nhật AirPods lên 3:");
cart.getCartInfo().forEach(function (line) {
  console.log(line);
});
console.log("Tổng tiền:", formatVND(cart.getTotal()));

// Xóa sản phẩm
const removed = cart.removeProduct("Tai nghe AirPods");
console.log("\nĐã xóa:", removed.product.name);
cart.getCartInfo().forEach(function (line) {
  console.log(line);
});
console.log("Tổng tiền sau khi xóa:", formatVND(cart.getTotal()));

// Các phương thức bổ sung
console.log("\n--- Phương thức bổ sung ---");
console.log("Số loại sản phẩm:", cart.items.length);
console.log("Tổng số lượng sản phẩm:", cart.getTotalQuantity());
console.log("Giỏ hàng trống?", cart.isEmpty());
const mostExpensive = cart.getMostExpensiveItem();
console.log("Sản phẩm đắt nhất:", mostExpensive ? mostExpensive.product.name : "Không có");

// Kiểm tra các trường hợp lỗi
console.log("\n--- Kiểm tra lỗi ---");
const errorCases = [
  function () { return cart.addProduct(p1, 0); },
  function () { return cart.addProduct(p1, 100); },
  function () { return cart.addProduct({ name: "Hàng giả" }, 1); },
  function () { return cart.removeProduct("Không tồn tại"); },
  function () { return cart.updateProductQuantity("Không tồn tại", 2); }
];

errorCases.forEach(function (fn, index) {
  try {
    fn();
  } catch (error) {
    console.log("Lỗi " + (index + 1) + ": " + error.message);
  }
});

// Xóa toàn bộ giỏ
cart.clear();
console.log("\nSau khi clear():", cart.isEmpty(), "-", cart.getCartInfo()[0]);
