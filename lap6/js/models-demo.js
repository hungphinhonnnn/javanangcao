/* ============================================================
   BÀI 6 - DEMO SỬ DỤNG CÁC CLASS/MODEL
   ============================================================ */

function runModelDemo() {
  const models = window.Lab06Models;
  const formatVND = window.Lab06Data.formatVND;
  const output = document.getElementById("modelOutput");

  // 1. Tạo cửa hàng và các sản phẩm
  const shop = new models.CoffeeShop("Cà Phê Phố");
  const arabica = new models.Product("CF01", "Cà phê Arabica", 120000, 20, "Cà phê rang xay");
  const robusta = new models.Product("CF02", "Cà phê Robusta", 90000, 25, "Cà phê rang xay");
  const green = new models.Product("CF03", "Cà phê xanh", 180000, 15, "Cà phê xanh");

  shop.addProduct(arabica);
  shop.addProduct(robusta);
  shop.addProduct(green);

  // 2. Tạo khách hàng
  const customer = new models.Customer(
    "KH01",
    "Nguyễn Văn An",
    "0901234567",
    "an.nguyen@example.com",
    "Quận 7, TP.HCM"
  );

  // 3. Thêm sản phẩm vào giỏ
  const cart = new models.Cart(customer);
  cart.addProduct(arabica, 2);
  cart.addProduct(robusta, 1);
  cart.addProduct(green, 1);

  // 4. Tạo đơn hàng và xác nhận
  const order = shop.placeOrder("DH001", cart);
  order.confirm();

  // 5. Hiển thị kết quả ra giao diện
  const itemsHtml = order.items.map(function (item) {
    return (
      '<div class="receipt-item">' +
        '<span>' + item.product.name + ' <em>x' + item.quantity + '</em></span>' +
        '<strong>' + formatVND(item.product.price * item.quantity) + '</strong>' +
      '</div>'
    );
  }).join("");

  output.innerHTML =
    '<div class="receipt">' +
      '<div class="receipt-head">' +
        '<div>' +
          '<h4>' + shop.name + '</h4>' +
          '<p>Hóa đơn mẫu · ' + order.createdAt.toLocaleString("vi-VN") + '</p>' +
        '</div>' +
        '<span class="status-pill">' + order.getStatusLabel() + '</span>' +
      '</div>' +
      '<div class="receipt-row"><span>Mã đơn</span><b>' + order.id + '</b></div>' +
      '<div class="receipt-row"><span>Khách hàng</span><b>' + customer.name + '</b></div>' +
      '<div class="receipt-row"><span>Số điện thoại</span><b>' + customer.phone + '</b></div>' +
      '<div class="receipt-items">' + itemsHtml + '</div>' +
      '<div class="receipt-total"><span>Tổng cộng</span><strong>' + formatVND(order.getTotal()) + '</strong></div>' +
      '<p class="receipt-note">' +
        'Tồn kho sau khi xác nhận: Arabica còn ' + arabica.stock +
        ', Robusta còn ' + robusta.stock +
        ', Green còn ' + green.stock + '. ' +
        'Doanh thu cửa hàng: ' + formatVND(shop.getRevenue()) + '.' +
      '</p>' +
    '</div>';

  // 6. In chi tiết ra Console để kiểm tra
  console.log("===== BÀI 6: DEMO CLASS/MODEL =====");
  console.log(shop.getInfo());
  console.log("Sản phẩm:");
  shop.products.forEach(function (product) {
    console.log("  - " + product.getInfo());
  });
  console.log("Khách hàng: " + customer.getInfo());
  console.log("Giỏ hàng ban đầu:");
  cart.getInfo().forEach(function (line) {
    console.log("  - " + line);
  });
  console.log("Đơn hàng:\n" + order.getInfo());
  console.log("Doanh thu: " + formatVND(shop.getRevenue()));
}

function initModelsDemo() {
  const button = document.getElementById("runModelDemo");
  if (button) {
    button.addEventListener("click", runModelDemo);
  }

  // Chạy demo ngay khi tải trang để người xem thấy kết quả
  runModelDemo();
}

window.Lab06ModelsDemo = { init: initModelsDemo };
