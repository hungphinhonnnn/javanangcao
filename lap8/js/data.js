/* Dữ liệu sản phẩm và mã giảm giá dùng cho LAB 08. */

(function () {
  "use strict";

  const products = [
    {
      id: "arabica",
      name: "Cà phê Arabica",
      price: 120000,
      image: "images/Arabica.jpg",
      stock: 20,
      origin: "Cầu Đất, Lâm Đồng",
      roast: "Rang vừa (Medium Roast)",
      notes: "Hương hoa quả chín, vị chua thanh dịu, hậu ngọt sâu",
      description: "Hạt Arabica tuyển chọn từ vùng cao nguyên Cầu Đất 1.500m, thích hợp pha Pour Over, Cold Brew và Espresso nhẹ."
    },
    {
      id: "robusta",
      name: "Cà phê Robusta",
      price: 90000,
      image: "images/Robusta.jpg",
      stock: 25,
      origin: "Buôn Ma Thuột, Đắk Lắk",
      roast: "Rang đậm (Dark Roast)",
      notes: "Đậm đà, hương sô-cô-la đắng và hạt dẻ rang, crema dày",
      description: "Hạt Robusta chế biến mật ong chuẩn gu cà phê phin truyền thống Việt Nam, hàm lượng caffeine cao giúp tỉnh táo."
    },
    {
      id: "green",
      name: "Cà phê xanh",
      price: 180000,
      image: "images/Green.jpg",
      stock: 15,
      origin: "Bảo Lộc, Lâm Đồng",
      roast: "Hạt tươi chưa rang (Green Bean)",
      notes: "Thảo mộc tự nhiên, thanh mát, giàu axit chlorogenic",
      description: "Cà phê xanh nguyên chất giữ trọn chất chống oxy hóa tự nhiên, phù hợp tự rang tại nhà hoặc pha chế detox."
    }
  ];

  const promoCodes = {
    COFFEE10: {
      code: "COFFEE10",
      type: "percent",
      value: 10,
      label: "Giảm 10% tổng đơn hàng"
    },
    GIAM20K: {
      code: "GIAM20K",
      type: "fixed",
      value: 20000,
      label: "Giảm trực tiếp 20.000đ"
    }
  };

  function formatVND(value) {
    return Number(value).toLocaleString("vi-VN") + "đ";
  }

  window.Lab08Data = {
    products: products,
    promoCodes: promoCodes,
    formatVND: formatVND
  };
})();
