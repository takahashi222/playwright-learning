(function exposeStaticProducts(globalScope) {
  // 这是一个立即执行函数（IIFE）：
  // 文件一加载就立刻运行，不需要额外调用。

  const STATIC_PRODUCTS = [
    {
      id: "p-001",
      title: "无线降噪耳机 A1",
      price: 799,
      currency: "CNY",
      category: "耳机",
      rating: 4.6,
      url: "/products#p-001"
      // 注意：这里是锚点链接，不是独立详情页地址。
    },
    {
      id: "p-002",
      title: "机械键盘 K87",
      price: 399,
      currency: "CNY",
      category: "键盘",
      rating: 4.4,
      url: "/products#p-002"
    },
    {
      id: "p-003",
      title: "人体工学鼠标 M Pro",
      price: 269,
      currency: "CNY",
      category: "鼠标",
      rating: 4.2,
      url: "/products#p-003"
    },
    {
      id: "p-004",
      title: "4K 显示器 27寸",
      price: 2299,
      currency: "CNY",
      category: "显示器",
      rating: 4.8,
      url: "/products#p-004"
    },
    {
      id: "p-005",
      title: "Type-C 扩展坞 8 合 1",
      price: 329,
      currency: "CNY",
      category: "配件",
      rating: 4.1,
      url: "/products#p-005"
    },
    {
      id: "p-006",
      title: "便携 SSD 1TB",
      price: 659,
      currency: "CNY",
      category: "存储",
      rating: 4.7,
      url: "/products#p-006"
    },
    {
      id: "p-007",
      title: "1080P 摄像头 C200",
      price: 239,
      currency: "CNY",
      category: "摄像头",
      rating: 4,
      url: "/products#p-007"
    },
    {
      id: "p-008",
      title: "桌面麦克风 Mic Mini",
      price: 319,
      currency: "CNY",
      category: "麦克风",
      rating: 4.3,
      url: "/products#p-008"
    }
  ];

  if (globalScope && typeof globalScope === "object") {
    globalScope.STATIC_PRODUCTS = STATIC_PRODUCTS;
    // 浏览器环境下挂到 window（或 globalThis），让前端代码能直接读到兜底数据。
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { STATIC_PRODUCTS };
    // Node 环境下通过 CommonJS 导出，供 api/products.js 复用同一份数据。
  }
})(typeof window !== "undefined" ? window : globalThis);
