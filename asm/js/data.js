/* Dữ liệu dùng chung cho toàn bộ website. */
(function () {
  'use strict';

  // Xác định đường dẫn gốc: các trang trong thư mục pages/ cần đi lên một cấp.
  var base = window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';

  var categories = [
    { id: 'dien-thoai', name: 'Điện thoại', image: 'category-phone.jpg', description: 'Flagship, tầm trung và các mẫy bán chạy nhất' },
    { id: 'laptop', name: 'Laptop', image: 'category-laptop.jpg', description: 'Mỏng nhẹ, mạnh mẽ cho học tập và làm việc' },
    { id: 'tai-nghe', name: 'Tai nghe', image: 'category-headphone.jpg', description: 'Âm thanh chất lượng cao, chống ồn chủ động' },
    { id: 'phu-kien', name: 'Phụ kiện', image: 'category-accessory.jpg', description: 'Đồng hồ, sạc nhanh, chuột và nhiều item hay' }
  ];


  var rawProducts = [
    {
      id: 'p01', name: 'iPhone 15 Pro Max 256GB', price: 29990000, oldPrice: 32990000,
      image: 'iphone.jpg', category: 'dien-thoai', groups: ['new', 'hot'],
      rating: 4.9, sold: 1200, badge: 'Mới', color: 'Titanium Tự nhiên',
      description: 'Chip A17 Pro mạnh mẽ, khung titan cao cấp, camera tele 5x và màn hình Super Retina XDR 120Hz.',
      specs: ['Màn hình 6.7" OLED 120Hz', 'Chip A17 Pro', 'Camera 48MP + tele 5x', 'Pin 4441 mAh']
    },
    {
      id: 'p02', name: 'Samsung Galaxy S24 Ultra 256GB', price: 27990000, oldPrice: 31990000,
      image: 'galaxy.jpg', category: 'dien-thoai', groups: ['hot', 'sale'],
      rating: 4.8, sold: 980, badge: 'Giảm 12%', color: 'Titanium Đen',
      description: 'Điện thoại cao cấp với bút S Pen tích hợp, camera 200MP và Galaxy AI hỗ trợ dịch thời gian thực.',
      specs: ['Màn hình 6.8" QHD+ 120Hz', 'Snapdragon 8 Gen 3', 'Camera 200MP', 'S Pen tích hợp']
    },
    {
      id: 'p03', name: 'Xiaomi 14 256GB', price: 16990000, oldPrice: 18990000,
      image: 'xiaomi.jpg', category: 'dien-thoai', groups: ['new', 'sale'],
      rating: 4.7, sold: 640, badge: 'Mới', color: 'Đen',
      description: 'Flagship nhỏ gọn với hệ thống camera Leica, màn hình OLED sáng và sạc nhanh 90W.',
      specs: ['Màn hình 6.36" OLED 120Hz', 'Snapdragon 8 Gen 3', 'Camera Leica 50MP', 'Sạc 90W']
    },
    {
      id: 'p04', name: 'MacBook Air M3 13" 256GB', price: 24990000, oldPrice: 26990000,
      image: 'macbook.jpg', category: 'laptop', groups: ['new', 'hot'],
      rating: 4.9, sold: 760, badge: 'Bán chạy', color: 'Bạc',
      description: 'Mỏng nhẹ, im lặng, pin trọn ngày làm việc nhờ chip M3 và thiết kế không quạt.',
      specs: ['Chip Apple M3 8-core', 'RAM 16GB / SSD 256GB', 'Màn hình Liquid Retina 13.6"', 'Pin đến 18 giờ']
    },
    {
      id: 'p05', name: 'Dell XPS 13 9340', price: 22990000, oldPrice: 26990000,
      image: 'dell.jpg', category: 'laptop', groups: ['sale', 'hot'],
      rating: 4.7, sold: 430, badge: 'Giảm 15%', color: 'Platinum',
      description: 'Laptop Windows cao cấp với màn hình InfinityEdge gần như không viền, hiệu năng Intel Core Ultra.',
      specs: ['Intel Core Ultra 7', 'RAM 16GB / SSD 512GB', 'Màn hình 13.4" FHD+', 'Cân nặng 1.19 kg']
    },
    {
      id: 'p06', name: 'Lenovo Yoga Slim 7', price: 18990000, oldPrice: 20990000,
      image: 'lenovo.jpg', category: 'laptop', groups: ['new'],
      rating: 4.6, sold: 320, badge: 'Mới', color: 'Xám',
      description: 'Ultrabook mỏng nhẹ, màn hình OLED sống động, phù hợp cho dân văn phòng và sinh viên.',
      specs: ['AMD Ryzen 7 8840HS', 'RAM 16GB / SSD 512GB', 'Màn hình 14" OLED 2.8K', 'Pin 70Wh']
    },
    {
      id: 'p07', name: 'Sony WH-1000XM5', price: 8990000, oldPrice: 10990000,
      image: 'sony.jpg', category: 'tai-nghe', groups: ['hot', 'sale'],
      rating: 4.9, sold: 1500, badge: 'Giảm 18%', color: 'Đen',
      description: 'Tai nghe chụp tai chống ồn hàng đầu, âm thanh chi tiết và pin 30 giờ cho mọi hành trình.',
      specs: ['Chống ồn chủ động QN1', 'Pin 30 giờ', 'Kết nối Bluetooth 5.2', 'Sạc nhanh 3 phút dùng 3 giờ']
    },
    {
      id: 'p08', name: 'Apple AirPods Pro 2', price: 5990000, oldPrice: 6990000,
      image: 'airpods.jpg', category: 'tai-nghe', groups: ['hot', 'new'],
      rating: 4.8, sold: 2100, badge: 'Bán chạy', color: 'Trắng',
      description: 'Tai nghe không dây với chống ồn chủ động, âm thanh không gian và hộp sạc USB-C.',
      specs: ['Chip H2', 'Chống ồn chủ động 2x', 'Pin 30 giờ cả hộp sạc', 'Kháng nước IP54']
    },
    {
      id: 'p09', name: 'JBL Tune 770NC', price: 2490000, oldPrice: 3290000,
      image: 'jbl.jpg', category: 'tai-nghe', groups: ['sale'],
      rating: 4.5, sold: 870, badge: 'Giảm 24%', color: 'Xanh dương',
      description: 'Tai nghe over-ear giá tốt âm bass mạnh, chống ồn và pin lên tới 70 giờ.',
      specs: ['Driver 40mm', 'Pin 70 giờ', 'Bluetooth 5.3', 'Gập gọn tiện lợi']
    },
    {
      id: 'p10', name: 'Apple Watch Series 9 41mm', price: 9990000, oldPrice: 10990000,
      image: 'watch.jpg', category: 'phu-kien', groups: ['new', 'hot'],
      rating: 4.8, sold: 690, badge: 'Mới', color: 'Đỏ',
      description: 'Đồng hồ thông minh theo dõi sức khỏe, thể thao và điều khiển bằng cử chỉ tap.',
      specs: ['Chip S9 SiP', 'Màn hình OLED 2000 nits', 'GPS & ECG', 'Kháng nước 50m']
    },
    {
      id: 'p11', name: 'Sạc nhanh Anker 65W GaN', price: 890000, oldPrice: 1190000,
      image: 'charger.jpg', category: 'phu-kien', groups: ['sale'],
      rating: 4.7, sold: 1800, badge: 'Giảm 25%', color: 'Đen',
      description: 'Củ sạc GaN nhỏ gọn, 3 cổng, sạc nhanh cho điện thoại, laptop và tai nghe cùng lúc.',
      specs: ['Công suất 65W', '2 USB-C + 1 USB-A', 'Công nghệ GaN II', 'Bảo hành 18 tháng']
    },
    {
      id: 'p12', name: 'Chuột Logitech MX Master 3S', price: 2290000, oldPrice: 2690000,
      image: 'mouse.jpg', category: 'phu-kien', groups: ['hot', 'sale'],
      rating: 4.9, sold: 1100, badge: 'Bán chạy', color: 'Graphite',
      description: 'Chuột không dây cao cấp cho dân văn phòng với cuộn MagSpeed và cảm biến 8000 DPI.',
      specs: ['Cảm biến 8000 DPI', 'Kết nối Bluetooth / Bolt', 'Pin 70 ngày', '7 nút lập trình được']
    }
  ];

  // Chuẩn hóa đường dẫn ảnh và thêm các trường phụ để hiển thị.
  var products = rawProducts.map(function (product) {
    product.image = base + 'images/' + product.image;
    product.discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
    return product;
  });

  var slides = [
    {
      image: base + 'images/banner-phone.jpg',
      eyebrow: 'SIÊU PHẨM ĐIỆN THOẠI',
      title: 'Nâng cấp trải nghiệm<br>với flagship 2024',
      description: 'Camera đỉnh cao, hiệu năng vượt trội - giá tốt nhất trong tháng này.',
      link: 'pages/products.html?category=dien-thoai',
      cta: 'Mua ngay'
    },
    {
      image: base + 'images/banner-laptop.jpg',
      eyebrow: 'LAPTOP CHO MỌI NHU CẦU',
      title: 'Làm việc nhanh hơn<br>với MacBook Air M3',
      description: 'Pin trọn ngày, thiết kế mỏng nhẹ, bảo hành chính hãng 12 tháng.',
      link: 'pages/products.html?category=laptop',
      cta: 'Xem laptop'
    },
    {
      image: base + 'images/banner-sale.jpg',
      eyebrow: 'FLASH SALE MỖI NGÀY',
      title: 'Săn deal phụ kiện<br>giảm tới 25%',
      description: 'Tai nghe, sạc nhanh, đồng hồ thông minh - số lượng giới hạn mỗi ngày.',
      link: 'pages/products.html?group=sale',
      cta: 'Săn deal'
    }
  ];

  function formatPrice(value) {
    return Number(value).toLocaleString('vi-VN') + '₫';
  }

  function getProductById(id) {
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === id) return products[i];
    }
    return null;
  }

  function getProductsByGroup(group) {
    return products.filter(function (product) {
      return product.groups.indexOf(group) !== -1;
    });
  }

  function getProductsByCategory(categoryId) {
    return products.filter(function (product) {
      return product.category === categoryId;
    });
  }

  function getCategoryName(categoryId) {
    var found = categories.filter(function (category) { return category.id === categoryId; })[0];
    return found ? found.name : 'Khác';
  }

  function searchProducts(keyword) {
    var key = String(keyword || '').trim().toLowerCase();
    if (!key) return products.slice();
    return products.filter(function (product) {
      return product.name.toLowerCase().indexOf(key) !== -1 ||
        getCategoryName(product.category).toLowerCase().indexOf(key) !== -1 ||
        product.description.toLowerCase().indexOf(key) !== -1;
    });
  }

  window.SHOP_DATA = {
    base: base,
    categories: categories,
    products: products,
    slides: slides,
    formatPrice: formatPrice,
    getProductById: getProductById,
    getProductsByGroup: getProductsByGroup,
    getProductsByCategory: getProductsByCategory,
    getCategoryName: getCategoryName,
    searchProducts: searchProducts
  };
})();
