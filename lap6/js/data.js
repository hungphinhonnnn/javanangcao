/* ============================================================
   DỮ LIỆU DÙNG CHUNG CHO BÀI 3, 4, 5
   Mảng JSON sản phẩm theo yêu cầu đề bài.
   ============================================================ */

const products = [
  {
    id: "arabica",
    name: "Cà phê Arabica",
    price: 120000,
    image: "images/Arabica.jpg",
    description: "Hương trái cây, vị chua thanh và hậu ngọt dịu.",
    stock: 20
  },
  {
    id: "robusta",
    name: "Cà phê Robusta",
    price: 90000,
    image: "images/Robusta.jpg",
    description: "Đậm vị, nhiều caffeine, phù hợp để tỉnh táo cả ngày.",
    stock: 25
  },
  {
    id: "green",
    name: "Cà phê xanh",
    price: 180000,
    image: "images/Green.jpg",
    description: "Cà phê xanh dịu nhẹ, thơm mát và dễ uống.",
    stock: 15
  }
];

// Lưu lại giá gốc để dùng cho chức năng "Khôi phục giá" ở Bài 5
const originalPrices = {};
products.forEach(function (product) {
  originalPrices[product.id] = product.price;
});

// Định dạng tiền Việt Nam: 120000 -> "120.000 VNĐ"
function formatVND(value) {
  return Number(value).toLocaleString("vi-VN") + " VNĐ";
}

// Xuất dữ liệu ra phạm vi toàn cục để các file JS khác sử dụng
window.Lab06Data = {
  products: products,
  originalPrices: originalPrices,
  formatVND: formatVND
};
