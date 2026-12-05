/* Dữ liệu sản phẩm dùng cho Bài 3 và Bài 4. */

const products = [
  {
    id: "arabica",
    name: "Cà phê Arabica",
    price: 120000,
    image: "images/Arabica.jpg",
    stock: 20
  },
  {
    id: "robusta",
    name: "Cà phê Robusta",
    price: 90000,
    image: "images/Robusta.jpg",
    stock: 25
  },
  {
    id: "green",
    name: "Cà phê xanh",
    price: 180000,
    image: "images/Green.jpg",
    stock: 15
  }
];

function formatVND(value) {
  return Number(value).toLocaleString("vi-VN") + "đ";
}

window.Lab07Data = {
  products: products,
  formatVND: formatVND
};
