export type ChapterId = "nha-rong" | "cong-chieng" | "cay-neu" | "mua-xoang";

export interface ChapterData {
  id: ChapterId;
  order: number;
  indexLabel: string;
  accessionNo: string;
  title: string;
  subtitleLabel: string;
  region: string;
  community: string;
  medium: string;
  significance: string;
  imageUrl: string;
  videoUrl?: string;
  figureCaption: string;
  shortIntro: string;
  pullQuote: string;
  editorialEssay: string[];
}

export const HERO_IMAGE = "/src/assets/images/tay_quang_ngai_hero_1797483448189.jpg";

export const CHAPTERS: ChapterData[] = [
  {
    id: "nha-rong",
    order: 1,
    indexLabel: "01",
    accessionNo: "TQN.01",
    title: "Nhà Rông",
    subtitleLabel: "Mái nhà chung giữa đại ngàn",
    region: "Sơn Hà, Sơn Tây, Ba Tơ, Minh Long",
    community: "Đồng bào Hrê, Ca Dong, Cor vùng cao Trường Sơn",
    medium: "Gỗ rừng, tre nứa, mây song và mái tranh dốc cao",
    significance: "Trục không gian thiêng liêng, nơi hội tụ cộng đồng và truyền lửa qua nhiều thế hệ",
    imageUrl: "/src/assets/images/chapter_01_nha_rong_1797483447646.jpg",
    videoUrl: "/assets/aistudio/nh__r_ng_7de228bb.mp4",
    figureCaption: "Hình 1 — Mái Nhà Rông vươn cao giữa sương chiều núi rừng miền Tây Quảng Ngãi.",
    shortIntro:
      "Mái Nhà Rông vút cao hướng lên trời xanh — trái tim kiến trúc cộng đồng, nơi giữ ngọn lửa thiêng và ký ức buôn làng miền Tây Quảng Ngãi.",
    pullQuote: "Mái Nhà Rông vươn giữa sương sớm không chỉ che mưa nắng, mà nâng đỡ cả ký ức của một buôn làng.",
    editorialEssay: [
      "Từ thung lũng sông Re đến những sườn núi mây phủ của Sơn Tây, Sơn Hà và Ba Tơ, hình bóng Nhà Rông sừng sững luôn là dấu hiệu đầu tiên báo hiệu một buôn làng trù phú. Kiến trúc mái dốc cao vút không dùng đinh sắt mà liên kết bằng mộng gỗ và dây mây dẻo dai, thể hiện tri thức bản địa sâu sắc về khí hậu và địa hình núi rừng.",
      "Bên trong không gian sàn gỗ thoáng rộng là bếp lửa cháy âm ỉ quanh năm. Đó là nơi diễn ra các cuộc họp làng trọng đại, đón khách quý từ phương xa và lưu giữ những báu vật tinh thần của cộng đồng trước khi bước vào mùa lễ hội.",
    ],
  },
  {
    id: "cong-chieng",
    order: 2,
    indexLabel: "02",
    accessionNo: "TQN.02",
    title: "Cồng Chiêng",
    subtitleLabel: "Thanh âm đồng thau gọi núi rừng",
    region: "Ba Tơ, Sơn Hà, Trà Bồng, Minh Long",
    community: "Nghệ nhân chiêng ba người Hrê và cộng đồng vùng cao",
    medium: "Hợp kim đồng thau rèn thủ công, dùi gỗ bọc vải",
    significance: "Ngôn ngữ đối thoại giữa con người với thần linh, thiên nhiên và tổ tiên",
    imageUrl: "/src/assets/images/chapter_02_cong_chieng_1797483447743.jpg",
    videoUrl: "/assets/aistudio/c_ng_chi_ng_deb71fdf.mp4",
    figureCaption: "Hình 2 — Nghệ nhân mặc thổ cẩm diễn tấu Cồng Chiêng bên ánh lửa sân làng.",
    shortIntro:
      "Tiếng Cồng Chiêng ngân vang qua vách núi Trường Sơn — di sản thanh âm thiêng liêng kết nối con người với thần linh và đất trời.",
    pullQuote: "Mỗi hồi chiêng ngân qua vách núi là một cuộc đối thoại thiêng liêng giữa con người và đại ngàn.",
    editorialEssay: [
      "Với đồng bào vùng cao Tây Quảng Ngãi, đặc biệt là nghệ thuật trình diễn chiêng ba của người Hrê đã được ghi danh Di sản Văn hóa Phi vật thể Quốc gia, Cồng Chiêng không đơn thuần là nhạc cụ mà là vật báu có linh hồn. Mỗi chiếc chiêng mang một âm sắc riêng — tiếng trầm như đất mẹ, tiếng vang như suối nguồn, tiếng ngân như gió đại ngàn.",
      "Khi bàn tay nghệ nhân gõ dùi và hãm âm bằng lòng bàn tay trái, từng đợt sóng âm chồng lớp tạo nên hòa âm đa thanh giàu cảm xúc, dẫn dắt không khí từ sự trang nghiêm của nghi lễ sang niềm hân hoan của hội làng.",
    ],
  },
  {
    id: "cay-neu",
    order: 3,
    indexLabel: "03",
    accessionNo: "TQN.03",
    title: "Cây Nêu",
    subtitleLabel: "Cột thiêng nối đất với trời xanh",
    region: "Trà Bồng, Sơn Tây, Sơn Hà, Ba Tơ",
    community: "Nghệ thuật trang trí Cây Nêu người Cor và đồng bào Tây Quảng Ngãi",
    medium: "Thân tre thẳng, gỗ điêu khắc bộ gu, tua rua nan tre và thổ cẩm",
    significance: "Biểu tượng vũ trụ quan, khát vọng mưa thuận gió hòa và mùa màng no ấm",
    imageUrl: "/src/assets/images/chapter_03_cay_neu_1797483449330.jpg",
    videoUrl: "/assets/aistudio/c_y_n_u_dff33816.mp4",
    figureCaption: "Hình 3 — Cây Nêu với hoa văn điêu khắc và tua rua tre nứa vươn cao giữa sân hội.",
    shortIntro:
      "Cây Nêu chạm khắc tinh xảo vươn thẳng giữa sân hội — nhịp cầu thiêng gửi gắm ước vọng mùa màng bội thu và bình yên cho buôn làng.",
    pullQuote: "Cây Nêu là tác phẩm điêu khắc giữa trời xanh, nơi nghệ thuật tạo hình và niềm tin bản địa hòa làm một.",
    editorialEssay: [
      "Nghệ thuật trang trí Cây Nêu của đồng bào Cor và các dân tộc miền Tây Quảng Ngãi là đỉnh cao của mỹ thuật dân gian vùng Trường Sơn. Không gian lễ hội chỉ thực sự khai mở khi Cây Nêu được dựng trang trọng ở vị trí trung tâm, đón lấy nắng gió đại ngàn.",
      "Từ gốc đến ngọn, cấu trúc Cây Nêu phản chiếu quan niệm về vũ trụ hài hòa: phần chân vững chãi gắn với đất, phần thân chạm khắc họa tiết hình học và bộ gu tinh xảo, phần ngọn vươn cao với hình chim báo tin lành tung cánh giữa mây trời.",
    ],
  },
  {
    id: "mua-xoang",
    order: 4,
    indexLabel: "04",
    accessionNo: "TQN.04",
    title: "Múa Xoang",
    subtitleLabel: "Vòng tay nối nhịp bên ánh lửa thiêng",
    region: "Khắp các buôn làng miền Tây Quảng Ngãi",
    community: "Cộng đồng trai tráng, thiếu nữ và già làng trong đêm hội",
    medium: "Vũ điệu vòng tròn cộng đồng hòa cùng tiếng chiêng và ánh lửa",
    significance: "Biểu tượng cao đẹp của tình đoàn kết, niềm vui sống và sự tiếp nối di sản",
    imageUrl: "/src/assets/images/chapter_04_mua_xoang_1797483452066.jpg",
    videoUrl: "/assets/aistudio/m_a_xoang_da588384.mp4",
    figureCaption: "Hình 4 — Vòng Múa Xoang quây quần quanh bếp lửa hồng dưới chân Nhà Rông và Cây Nêu.",
    shortIntro:
      "Những bàn tay nắm chặt trong vòng Múa Xoang bên ánh lửa hồng — khép lại hành trình bằng hơi ấm tình người và sức sống bền bỉ của đại ngàn.",
    pullQuote: "Khi bàn tay chạm bàn tay trong vòng Xoang bên bếp lửa, khoảng cách tan biến chỉ còn lại nhịp đập của đại ngàn.",
    editorialEssay: [
      "Nếu Nhà Rông là không gian, Cồng Chiêng là thanh âm và Cây Nêu là biểu tượng thiêng, thì Múa Xoang chính là hơi thở sống động nhất làm trọn vẹn bức tranh lễ hội miền Tây Quảng Ngãi. Vũ điệu không đòi hỏi động tác cầu kỳ mà tôn vinh sự đồng điệu: vai kề vai, tay nắm tay, bước chân tiến lùi uyển chuyển theo vòng tròn ngược chiều kim đồng hồ.",
      "Càng về khuya, ánh lửa càng đượm hồng, vòng Xoang càng mở rộng đón cả những vị khách phương xa hòa vào dòng chảy văn hóa bản địa. Đó chính là lời chào nồng hậu nhất của đất và người Tây Quảng Ngãi gửi đến mọi người ghé thăm.",
    ],
  },
];
