/* ============================================================
   BÀI 6 - CLASS/MODEL CHO CỬA HÀNG CÀ PHÊ
   Nghiệp vụ: quản lý sản phẩm, khách hàng, giỏ hàng và đơn hàng.
   ============================================================ */

// ---------------------- PRODUCT ----------------------
class Product {
  constructor(id, name, price, stock = 0, category = "Cà phê") {
    if (!id || !name) {
      throw new Error("Product: mã và tên sản phẩm không được để trống");
    }
    if (typeof price !== "number" || price < 0) {
      throw new Error("Product: giá phải là số không âm");
    }
    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error("Product: tồn kho phải là số nguyên không âm");
    }

    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
    this.category = category;
  }

  getFormattedPrice() {
    return this.price.toLocaleString("vi-VN") + " VNĐ";
  }

  isAvailable(quantity = 1) {
    return Number.isInteger(quantity) && quantity > 0 && this.stock >= quantity;
  }

  reduceStock(quantity = 1) {
    if (!this.isAvailable(quantity)) {
      throw new Error("Không đủ tồn kho cho sản phẩm '" + this.name + "'");
    }
    this.stock -= quantity;
    return this;
  }

  restock(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Số lượng nhập kho phải là số nguyên dương");
    }
    this.stock += quantity;
    return this;
  }

  getInfo() {
    return (
      this.name + " (" + this.category + ") - " +
      this.getFormattedPrice() + " - tồn kho: " + this.stock
    );
  }
}

// ---------------------- CUSTOMER ----------------------
class Customer {
  constructor(id, name, phone, email, address = "") {
    if (!id || !name) {
      throw new Error("Customer: mã và tên khách hàng không được để trống");
    }
    if (!phone) {
      throw new Error("Customer: số điện thoại không được để trống");
    }

    this.id = id;
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.address = address;
  }

  updatePhone(phone) {
    if (!phone) {
      throw new Error("Số điện thoại không hợp lệ");
    }
    this.phone = phone;
    return this;
  }

  updateAddress(address) {
    this.address = address;
    return this;
  }

  getInfo() {
    return (
      this.name + " - SĐT: " + this.phone +
      " - Email: " + (this.email || "Chưa có") +
      " - Địa chỉ: " + (this.address || "Chưa có")
    );
  }
}

// ---------------------- CART ----------------------
class Cart {
  constructor(customer = null) {
    this.customer = customer;
    this.items = [];
  }

  findItem(productId) {
    return this.items.find(function (item) {
      return item.product.id === productId;
    });
  }

  addProduct(product, quantity = 1) {
    if (!(product instanceof Product)) {
      throw new Error("Cart: sản phẩm không hợp lệ");
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Cart: số lượng phải là số nguyên dương");
    }

    const existing = this.findItem(product.id);
    const totalQuantity = (existing ? existing.quantity : 0) + quantity;

    if (!product.isAvailable(totalQuantity)) {
      throw new Error("Cart: không đủ tồn kho cho '" + product.name + "'");
    }

    if (existing) {
      existing.quantity = totalQuantity;
    } else {
      this.items.push({ product: product, quantity: quantity });
    }
    return this;
  }

  removeProduct(productId) {
    const index = this.items.findIndex(function (item) {
      return item.product.id === productId;
    });
    if (index === -1) {
      throw new Error("Cart: không tìm thấy sản phẩm trong giỏ");
    }
    return this.items.splice(index, 1)[0];
  }

  updateQuantity(productId, quantity) {
    const item = this.findItem(productId);
    if (!item) {
      throw new Error("Cart: không tìm thấy sản phẩm trong giỏ");
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Cart: số lượng phải là số nguyên dương");
    }
    if (!item.product.isAvailable(quantity)) {
      throw new Error("Cart: số lượng vượt quá tồn kho");
    }
    item.quantity = quantity;
    return this;
  }

  getItemCount() {
    return this.items.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  getSubtotal() {
    return this.items.reduce(function (total, item) {
      return total + item.product.price * item.quantity;
    }, 0);
  }

  clear() {
    this.items = [];
    return this;
  }

  getInfo() {
    if (this.items.length === 0) {
      return ["Giỏ hàng đang trống."];
    }
    return this.items.map(function (item) {
      return (
        item.product.name + " x" + item.quantity + " = " +
        (item.product.price * item.quantity).toLocaleString("vi-VN") + " VNĐ"
      );
    });
  }
}

// ---------------------- ORDER ----------------------
class Order {
  constructor(id, customer, cart) {
    if (!(customer instanceof Customer)) {
      throw new Error("Order: khách hàng không hợp lệ");
    }
    if (!(cart instanceof Cart) || cart.items.length === 0) {
      throw new Error("Order: giỏ hàng phải có ít nhất một sản phẩm");
    }

    this.id = id;
    this.customer = customer;
    // Sao chép dữ liệu để đơn hàng không bị thay đổi khi giỏ hàng thay đổi sau đó
    this.items = cart.items.map(function (item) {
      return { product: item.product, quantity: item.quantity };
    });
    this.status = "pending";
    this.createdAt = new Date();
  }

  getLineTotal(item) {
    return item.product.price * item.quantity;
  }

  getTotal() {
    const self = this;
    return this.items.reduce(function (total, item) {
      return total + self.getLineTotal(item);
    }, 0);
  }

  confirm() {
    if (this.status === "canceled") {
      throw new Error("Không thể xác nhận đơn hàng đã hủy");
    }
    // Trừ tồn kho khi đơn hàng được xác nhận
    this.items.forEach(function (item) {
      item.product.reduceStock(item.quantity);
    });
    this.status = "confirmed";
    return this;
  }

  cancel() {
    if (this.status === "confirmed") {
      throw new Error("Không thể hủy đơn hàng đã xác nhận");
    }
    this.status = "canceled";
    return this;
  }

  getStatusLabel() {
    if (this.status === "confirmed") return "Đã xác nhận";
    if (this.status === "canceled") return "Đã hủy";
    return "Chờ xử lý";
  }

  getInfo() {
    const lines = this.items.map(function (item) {
      return (
        "  - " + item.product.name + " x" + item.quantity +
        " = " + (item.product.price * item.quantity).toLocaleString("vi-VN") + " VNĐ"
      );
    });

    return [
      "Mã đơn: " + this.id,
      "Khách hàng: " + this.customer.name,
      "Trạng thái: " + this.getStatusLabel(),
      "Sản phẩm:"
    ].concat(lines).concat([
      "Tổng tiền: " + this.getTotal().toLocaleString("vi-VN") + " VNĐ"
    ]).join("\n");
  }
}

// ---------------------- COFFEE SHOP ----------------------
class CoffeeShop {
  constructor(name) {
    this.name = name;
    this.products = [];
    this.orders = [];
  }

  addProduct(product) {
    if (!(product instanceof Product)) {
      throw new Error("CoffeeShop: sản phẩm không hợp lệ");
    }
    if (this.findProduct(product.id)) {
      throw new Error("CoffeeShop: mã sản phẩm đã tồn tại");
    }
    this.products.push(product);
    return this;
  }

  findProduct(productId) {
    return this.products.find(function (product) {
      return product.id === productId;
    });
  }

  placeOrder(orderId, cart) {
    const order = new Order(orderId, cart.customer, cart);
    this.orders.push(order);
    return order;
  }

  getRevenue() {
    return this.orders
      .filter(function (order) { return order.status === "confirmed"; })
      .reduce(function (total, order) { return total + order.getTotal(); }, 0);
  }

  getInfo() {
    return (
      "Cửa hàng: " + this.name +
      " | Sản phẩm: " + this.products.length +
      " | Đơn hàng: " + this.orders.length
    );
  }
}

// Xuất các class ra phạm vi toàn cục
window.Lab06Models = {
  Product: Product,
  Customer: Customer,
  Cart: Cart,
  Order: Order,
  CoffeeShop: CoffeeShop
};
