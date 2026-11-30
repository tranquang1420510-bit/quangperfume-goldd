import { collection, doc, getDocs, query, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DeviceType, OrderStatus, PaymentMethod, Product, TrafficSource } from '../types';
import { generateSafeId } from '../utils/format';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_mq_perfume_1796057895547.jpg',
  mens: '/src/assets/images/perfume_mens_noir_1796057895076.jpg',
  womens: '/src/assets/images/perfume_womens_lumiere_1796057895597.jpg',
  unisex: '/src/assets/images/perfume_unisex_apothecary_1796057896636.jpg',
  gift: '/src/assets/images/perfume_gift_coffret_1796057897647.jpg',
  atelier: '/src/assets/images/atelier_mq_story_1796057898384.jpg',
} as const;

export const DEFAULT_USAGE_GUIDE =
  'Xịt cách da khoảng 15–20cm tại các điểm mạch đập như cổ tay, sau gáy và xương quai xanh để hương thơm khuếch tán tự nhiên và lưu giữ suốt nhiều giờ. Tránh chà xát cổ tay sau khi xịt.';

export const OFFICIAL_CATALOG: Product[] = [
  // === NƯỚC HOA NAM (Giá tham chiếu Orchard, Namperfume, Thế Giới Nước Hoa) ===
  {
    id: 'dior-sauvage-edp',
    name: 'Dior Sauvage EDP',
    brand: 'Dior',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Bản hòa ca phóng khoáng giữa cam Bergamot vùng Calabria và hương tiêu Tứ Xuyên nồng nàn, lắng đọng trên nền Ambroxan ấm áp và vani Papua đầy nam tính.',
    scentFamily: 'Hương dương xỉ phương Đông (Oriental Fougere)',
    style: 'Mạnh mẽ, Phong trần, Cuốn hút',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Cam Bergamot Calabria',
    middleNotes: 'Hoa oải hương, Tiêu Tứ Xuyên, Đại hồi, Nhục đậu khấu',
    baseNotes: 'Ambroxan, Vani Papua New Guinea',
    imageUrl: '/src/assets/images/perfumes/dior-sauvage-edp.jpg',
    price10ml: 430000,
    price50ml: 2550000,
    price100ml: 3350000,
    originalPrice100ml: 3750000,
    stock10ml: 28,
    stock50ml: 14,
    stock100ml: 19,
    isBestSeller: true,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'bleu-de-chanel-edp',
    name: 'Bleu de Chanel EDP',
    brand: 'Chanel',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Biểu tượng của người đàn ông điềm tĩnh và bản lĩnh. Lớp hương chanh bưởi thanh lịch mở đầu cho gỗ tuyết tùng, gừng cay nhẹ và hổ phách trầm sâu.',
    scentFamily: 'Hương gỗ thơm (Woody Aromatic)',
    style: 'Lịch lãm, Chững chạc, Sang trọng',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Quả bưởi, Chanh vàng, Bạc hà, Tiêu hồng',
    middleNotes: 'Gừng, Nhục đậu khấu, Hoa nhài, Iso E Super',
    baseNotes: 'Nhang trầm, Gỗ đàn hương, Tuyết tùng, Hoắc hương, Hổ phách',
    imageUrl: '/src/assets/images/perfumes/bleu-de-chanel-edp.jpg',
    price10ml: 490000,
    price50ml: 2790000,
    price100ml: 3490000,
    originalPrice100ml: 3890000,
    stock10ml: 24,
    stock50ml: 11,
    stock100ml: 16,
    isBestSeller: true,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'ysl-y-edp',
    name: 'YSL Y EDP',
    brand: 'Yves Saint Laurent',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Hương táo xanh giòn mát quyện cùng xô thơm tươi mới và đậu Tonka quyến rũ, khắc họa hình ảnh quý ông hiện đại tự tin chinh phục mọi thử thách.',
    scentFamily: 'Hương dương xỉ thơm (Aromatic Fougere)',
    style: 'Trẻ trung, Sắc sảo, Đa dụng',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Táo xanh, Gừng, Cam Bergamot',
    middleNotes: 'Cây xô thơm, Quả bách xù, Hoa phong lữ',
    baseNotes: 'Hổ phách gỗ, Đậu Tonka, Tuyết tùng, Cỏ hương bài',
    imageUrl: '/src/assets/images/perfumes/ysl-y-edp.jpg',
    price10ml: 350000,
    price50ml: 2290000,
    price100ml: 2850000,
    stock10ml: 22,
    stock50ml: 12,
    stock100ml: 14,
    isBestSeller: true,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'versace-dylan-blue',
    name: 'Versace Dylan Blue',
    brand: 'Versace',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Làn gió Địa Trung Hải đầy năng lượng với hương nước biển, lá sung, tiêu đen và xạ hương khoáng đạt — lựa chọn hoàn hảo cho ngày làm việc năng động.',
    scentFamily: 'Hương dương xỉ thơm (Aromatic Fougere)',
    style: 'Năng động, Nam tính, Hiện đại',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hương nước, Cam Bergamot, Bưởi, Lá sung',
    middleNotes: 'Lá hoa tím, Giấy cói, Hoắc hương, Tiêu đen, Ambroxan',
    baseNotes: 'Xạ hương, Nhang trầm, Đậu Tonka, Nghệ tây',
    imageUrl: '/src/assets/images/perfumes/versace-dylan-blue.jpg',
    price10ml: 270000,
    price50ml: 1590000,
    price100ml: 1990000,
    originalPrice100ml: 2350000,
    stock10ml: 30,
    stock50ml: 18,
    stock100ml: 20,
    isBestSeller: false,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'acqua-di-gio-profondo',
    name: 'Acqua di Giò Profondo',
    brand: 'Giorgio Armani',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Chiều sâu thẳm của đại dương kết hợp tinh dầu quýt xanh, hương thảo và khoáng chất biển sâu, mang lại cảm giác sảng khoái và tinh tế.',
    scentFamily: 'Hương biển thơm (Aromatic Aquatic)',
    style: 'Thanh mát, Tinh khiết, Lôi cuốn',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hương biển, Aquozone, Cam Bergamot, Quýt xanh',
    middleNotes: 'Hương thảo, Hoa oải hương, Cây bách, Nhũ hương',
    baseNotes: 'Hổ phách khoáng, Xạ hương, Hoắc hương',
    imageUrl: '/src/assets/images/perfumes/acqua-di-gio-profondo.jpg',
    price10ml: 380000,
    price50ml: 2350000,
    price100ml: 2950000,
    stock10ml: 16,
    stock50ml: 9,
    stock100ml: 12,
    isBestSeller: false,
    isNew: true,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'montblanc-explorer',
    name: 'Montblanc Explorer',
    brand: 'Montblanc',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Hành trình khám phá thiên nhiên hùng vĩ qua hương cam Bergamot tươi sáng, cỏ hương bài Haiti và da thuộc nam tính, bền bỉ.',
    scentFamily: 'Hương gỗ thơm (Woody Aromatic)',
    style: 'Phiêu lưu, Lịch thiệp, Bền bỉ',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Cam Bergamot, Tiêu hồng, Xô thơm',
    middleNotes: 'Cỏ hương bài Haiti, Da thuộc',
    baseNotes: 'Ambroxan, Gỗ Akigala, Lá hoắc hương Indonesia, Cacao',
    imageUrl: '/src/assets/images/perfumes/montblanc-explorer.jpg',
    price10ml: 250000,
    price50ml: 1390000,
    price100ml: 1890000,
    stock10ml: 25,
    stock50ml: 15,
    stock100ml: 18,
    isBestSeller: false,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'terre-dhermes-edt',
    name: "Terre d'Hermès EDT",
    brand: 'Hermès',
    gender: 'nam',
    category: 'nuoc-hoa-nam',
    description:
      'Kiệt tác giao hòa giữa đất và trời: vị cam đắng và bưởi sắc nét hòa quyện cùng đá lửa khoáng chất, tiêu đen và gỗ tuyết tùng Atlas.',
    scentFamily: 'Hương gỗ cay (Woody Spicy)',
    style: 'Trưởng thành, Đẳng cấp, Nghệ thuật',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Cam vàng, Quả bưởi',
    middleNotes: 'Tiêu đen, Hoa phong lữ, Đá lửa khoáng',
    baseNotes: 'Cỏ hương bài, Tuyết tùng, Hoắc hương, Nhựa Benzoin',
    imageUrl: 'bottle://terre-dhermes-edt',
    price10ml: 410000,
    price50ml: 2390000,
    price100ml: 3050000,
    stock10ml: 14,
    stock50ml: 8,
    stock100ml: 11,
    isBestSeller: false,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: false,
  },

  // === NƯỚC HOA NỮ ===
  {
    id: 'miss-dior-blooming-bouquet',
    name: 'Miss Dior Blooming Bouquet',
    brand: 'Dior',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Bó hoa mẫu đơn và hoa hồng Damascus tươi tắn trong sương sớm, điểm xuyết quýt Sicily dịu ngọt và xạ hương trắng tinh khôi.',
    scentFamily: 'Hương hoa cỏ (Floral)',
    style: 'Dịu dàng, Nữ tính, Thanh tao',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Quýt Sicily, Đậu ngọt',
    middleNotes: 'Hoa mẫu đơn hồng, Hoa hồng Damascus, Quả mơ, Đào',
    baseNotes: 'Xạ hương trắng',
    imageUrl: '/src/assets/images/perfumes/miss-dior-blooming-bouquet.jpg',
    price10ml: 390000,
    price50ml: 1950000,
    price100ml: 2650000,
    originalPrice100ml: 2980000,
    stock10ml: 26,
    stock50ml: 15,
    stock100ml: 17,
    isBestSeller: true,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'chanel-coco-mademoiselle',
    name: 'Chanel Coco Mademoiselle',
    brand: 'Chanel',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Vẻ đẹp kiêu kỳ của người phụ nữ hiện đại với cam quýt tươi sáng, hoa nhài, hoa hồng Tháng Năm và nền hoắc hương tinh khiết quyến rũ.',
    scentFamily: 'Hương hoa cỏ phương Đông (Oriental Floral)',
    style: 'Kiêu sa, Quyến rũ, Thời thượng',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Cam vàng, Quýt hồng, Hoa cam, Cam Bergamot',
    middleNotes: 'Hoa hồng Thổ Nhĩ Kỳ, Hoa nhài, Hoa trinh nữ, Ngọc lan tây',
    baseNotes: 'Hoắc hương, Xạ hương trắng, Vani, Cỏ hương bài, Đậu Tonka',
    imageUrl: '/src/assets/images/perfumes/chanel-coco-mademoiselle.jpg',
    price10ml: 440000,
    price50ml: 2990000,
    price100ml: 4150000,
    originalPrice100ml: 4550000,
    stock10ml: 20,
    stock50ml: 10,
    stock100ml: 13,
    isBestSeller: true,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'ysl-libre-edp',
    name: 'YSL Libre EDP',
    brand: 'Yves Saint Laurent',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Tuyên ngôn tự do đầy táo bạo khi kết hợp hoa oải hương Pháp thanh thoát với hoa cam Morocco nồng nàn và vani Madagascar ấm áp.',
    scentFamily: 'Hương hoa cỏ phương Đông (Amber Fougere)',
    style: 'Tự tin, Quyền lực, Cá tính',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hoa oải hương, Quýt hồng, Lý chua đen, Tinh dầu lá cam',
    middleNotes: 'Hoa oải hương, Hoa cam, Hoa nhài',
    baseNotes: 'Vani Madagascar, Xạ hương, Tuyết tùng, Long diên hương',
    imageUrl: '/src/assets/images/perfumes/ysl-libre-edp.jpg',
    price10ml: 390000,
    price50ml: 2350000,
    price100ml: 3050000,
    stock10ml: 22,
    stock50ml: 12,
    stock100ml: 15,
    isBestSeller: true,
    isNew: true,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'lancome-la-vie-est-belle',
    name: 'Lancôme La Vie Est Belle',
    brand: 'Lancôme',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Hương vị ngọt ngào của niềm hạnh phúc: quả lê, lý chua đen hòa quyện hoa diên vĩ Pallida, kẹo nhân hạt Praline và vani sang trọng.',
    scentFamily: 'Hương hoa cỏ thực phẩm (Floral Fruity Gourmand)',
    style: 'Ngọt ngào, Ấm áp, Lạc quan',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Lý chua đen, Quả lê',
    middleNotes: 'Hoa diên vĩ, Hoa nhài, Hoa cam',
    baseNotes: 'Kẹo Praline, Vani, Hoắc hương, Đậu Tonka',
    imageUrl: '/src/assets/images/perfumes/lancome-la-vie-est-belle.jpg',
    price10ml: 370000,
    price50ml: 2190000,
    price100ml: 2890000,
    stock10ml: 18,
    stock50ml: 9,
    stock100ml: 14,
    isBestSeller: false,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'dior-jadore-edp',
    name: "Dior J'adore EDP",
    brand: 'Dior',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Biểu tượng vàng rực rỡ của sự nữ tính với bó hoa ngọc lan tây, hoa nhài Sambac và hoa hồng Damascus mềm mại như lụa.',
    scentFamily: 'Hương hoa cỏ trái cây (Floral Fruity)',
    style: 'Quý phái, Lộng lẫy, Cổ điển',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Quả lê, Dưa gang, Hoa mộc lan, Quả đào, Cam Bergamot',
    middleNotes: 'Hoa nhài, Hoa huệ, Hoa lan Nam Phi, Hoa hồng, Hoa linh lan',
    baseNotes: 'Xạ hương, Vani, Tuyết tùng, Quả mâm xôi đen',
    imageUrl: '/src/assets/images/perfumes/dior-jadore-edp.jpg',
    price10ml: 420000,
    price50ml: 2390000,
    price100ml: 3190000,
    stock10ml: 14,
    stock50ml: 7,
    stock100ml: 10,
    isBestSeller: false,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'gucci-bloom-edp',
    name: 'Gucci Bloom EDP',
    brand: 'Gucci',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Khu vườn hoa trắng nở rộ tự nhiên với hoa huệ trắng, hoa nhài và sử quân tử Rangoon, tôn vinh nét đẹp chân thật và sâu lắng.',
    scentFamily: 'Hương hoa cỏ trắng (Floral)',
    style: 'Trang nhã, Tự nhiên, Nghệ sĩ',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hoa nhài Sambac',
    middleNotes: 'Hoa huệ trắng',
    baseNotes: 'Hoa sử quân tử (Rangoon Creeper), Rễ diên vĩ',
    imageUrl: '/src/assets/images/perfumes/gucci-bloom-edp.jpg',
    price10ml: 360000,
    price50ml: 1990000,
    price100ml: 2750000,
    stock10ml: 17,
    stock50ml: 11,
    stock100ml: 12,
    isBestSeller: false,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'burberry-her-edp',
    name: 'Burberry Her EDP',
    brand: 'Burberry',
    gender: 'nu',
    category: 'nuoc-hoa-nu',
    description:
      'Hơi thở năng động của London qua nốt dâu tây, mâm xôi mọng nước kết hợp hoa tím, hổ phách và gỗ xạ hương mịn màng.',
    scentFamily: 'Hương hoa cỏ trái cây thực phẩm (Floral Fruity Gourmand)',
    style: 'Trẻ trung, Ngọt thanh, Phóng khoáng',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Dâu tây, Mâm xôi, Quả anh đào chua, Lý chua đen',
    middleNotes: 'Hoa tím, Hoa nhài',
    baseNotes: 'Xạ hương, Vani, Cashmeran, Hổ phách, Rêu sồi',
    imageUrl: '/src/assets/images/perfumes/burberry-her-edp.jpg',
    price10ml: 340000,
    price50ml: 1890000,
    price100ml: 2550000,
    originalPrice100ml: 2890000,
    stock10ml: 21,
    stock50ml: 13,
    stock100ml: 15,
    isBestSeller: false,
    isNew: true,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: true,
  },

  // === NƯỚC HOA UNISEX ===
  {
    id: 'baccarat-rouge-540',
    name: 'Baccarat Rouge 540',
    brand: 'Maison Francis Kurkdjian',
    gender: 'unisex',
    category: 'nuoc-hoa-cao-cap',
    description:
      'Tuyệt tác pha lê đỏ của bậc thầy Francis Kurkdjian: nhụy hoa nghệ tây, hoa nhài Ai Cập quyện cùng long diên hương và gỗ tuyết tùng tạo vầng hào quang lưu hương bền lâu.',
    scentFamily: 'Hương hổ phách hoa cỏ (Amber Floral)',
    style: 'Xa xỉ, Độc bản, Gây nghiện',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Nhụy hoa nghệ tây, Hoa nhài',
    middleNotes: 'Gỗ hổ phách (Amberwood), Long diên hương',
    baseNotes: 'Nhựa cây tùng, Gỗ tuyết tùng',
    imageUrl: '/src/assets/images/perfumes/baccarat-rouge-540.jpg',
    price10ml: 950000,
    price50ml: 5450000,
    price100ml: 7350000,
    originalPrice100ml: 7950000,
    stock10ml: 12,
    stock50ml: 5,
    stock100ml: 7,
    isBestSeller: true,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: true,
  },
  {
    id: 'le-labo-santal-33',
    name: 'Le Labo Santal 33',
    brand: 'Le Labo',
    gender: 'unisex',
    category: 'nuoc-hoa-cao-cap',
    description:
      'Mùi hương biểu tượng của sự tối giản đầy khí chất với gỗ đàn hương Úc, tuyết tùng Virginia, bạch đậu khấu và da thuộc khói nhẹ.',
    scentFamily: 'Hương gỗ thơm (Woody Aromatic)',
    style: 'Nghệ thuật, Tối giản, Khác biệt',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hoa tím, Bạch đậu khấu',
    middleNotes: 'Hoa diên vĩ, Giấy cói',
    baseNotes: 'Gỗ đàn hương, Tuyết tùng, Da thuộc, Hổ phách',
    imageUrl: '/src/assets/images/perfumes/le-labo-santal-33.jpg',
    price10ml: 650000,
    price50ml: 5850000,
    price100ml: 8250000,
    stock10ml: 15,
    stock50ml: 6,
    stock100ml: 8,
    isBestSeller: true,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'jo-malone-wood-sage-sea-salt',
    name: 'Jo Malone Wood Sage & Sea Salt',
    brand: 'Jo Malone',
    gender: 'unisex',
    category: 'nuoc-hoa-unisex',
    description:
      'Hương gió biển mặn nhẹ hòa cùng lá xô thơm đất mộc, hạt vông vang và bưởi thanh thoát — tinh giản như một buổi dạo bước bên bờ đá.',
    scentFamily: 'Hương thơm biển (Aromatic)',
    style: 'Tự do, Thanh lịch, Dễ dùng mỗi ngày',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Hạt vông vang (Ambrette), Bưởi',
    middleNotes: 'Muối biển',
    baseNotes: 'Xô thơm, Rong biển, Gỗ lũa',
    imageUrl: '/src/assets/images/perfumes/jo-malone-wood-sage-sea-salt.jpg',
    price10ml: 390000,
    price50ml: 2450000,
    price100ml: 3490000,
    stock10ml: 19,
    stock50ml: 10,
    stock100ml: 12,
    isBestSeller: false,
    isNew: true,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'tom-ford-oud-wood',
    name: 'Tom Ford Oud Wood',
    brand: 'Tom Ford',
    gender: 'unisex',
    category: 'nuoc-hoa-cao-cap',
    description:
      'Trầm hương quý hiếm được gọt giũa tinh tế cùng gỗ hồng mộc Brazil, tiêu Tứ Xuyên, gỗ đàn hương và đậu Tonka ấm áp đầy quyền lực.',
    scentFamily: 'Hương gỗ phương Đông (Amber Woody)',
    style: 'Quyền lực, Trầm ấm, Thượng lưu',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Gỗ hồng mộc, Bạch đậu khấu, Tiêu Tứ Xuyên',
    middleNotes: 'Trầm hương (Oud), Gỗ đàn hương, Cỏ hương bài',
    baseNotes: 'Đậu Tonka, Vani, Hổ phách',
    imageUrl: '/src/assets/images/perfumes/tom-ford-oud-wood.jpg',
    price10ml: 650000,
    price50ml: 4950000,
    price100ml: 7250000,
    stock10ml: 10,
    stock50ml: 4,
    stock100ml: 6,
    isBestSeller: false,
    isNew: false,
    isLuxury: true,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'calvin-klein-ck-one',
    name: 'Calvin Klein CK One',
    brand: 'Calvin Klein',
    gender: 'unisex',
    category: 'nuoc-hoa-unisex',
    description:
      'Biểu tượng vượt thời gian của sự tươi mát thuần khiết với chanh, dứa, trà xanh và xạ hương nhẹ nhàng, phù hợp cho cả nam và nữ.',
    scentFamily: 'Hương cam chanh thơm (Citrus Aromatic)',
    style: 'Tươi mát, Thoải mái, Năng lượng',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Chanh vàng, Cam Bergamot, Dứa, Đu đủ, Thảo quả',
    middleNotes: 'Hoa nhài, Hoa linh lan, Hoa hồng, Nhục đậu khấu',
    baseNotes: 'Trà xanh, Xạ hương, Tuyết tùng, Gỗ đàn hương, Rêu sồi',
    imageUrl: '/src/assets/images/perfumes/calvin-klein-ck-one.jpg',
    price10ml: 210000,
    price50ml: 850000,
    price100ml: 1150000,
    stock10ml: 34,
    stock50ml: 20,
    stock100ml: 25,
    isBestSeller: false,
    isNew: false,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },
  {
    id: 'replica-lazy-sunday-morning',
    name: 'Replica Lazy Sunday Morning',
    brand: 'Maison Margiela',
    gender: 'unisex',
    category: 'nuoc-hoa-unisex',
    description:
      'Gợi nhớ cảm giác cuộn mình trong ga giường lanh trắng muốt sáng Chủ Nhật với aldehyde sạch sẽ, hoa linh lan, hoa hồng và xạ hương trắng.',
    scentFamily: 'Hương hoa cỏ gỗ xạ hương (Floral Woody Musk)',
    style: 'Thuần khiết, Thư thái, Tinh tế',
    usageGuide: DEFAULT_USAGE_GUIDE,
    topNotes: 'Aldehydes, Quả lê, Hoa linh lan',
    middleNotes: 'Hoa diên vĩ, Hoa hồng, Hoa cam',
    baseNotes: 'Xạ hương trắng, Lá hoắc hương, Hạt vông vang',
    imageUrl: '/src/assets/images/perfumes/replica-lazy-sunday-morning.jpg',
    price10ml: 390000,
    price50ml: 2450000,
    price100ml: 3450000,
    stock10ml: 18,
    stock50ml: 11,
    stock100ml: 14,
    isBestSeller: false,
    isNew: true,
    isLuxury: false,
    isGiftSet: false,
    isOnSale: false,
  },

  // === SET QUÀ TẶNG & BỘ SƯU TẬP CAO CẤP ===
  {
    id: 'mq-heritage-gift-coffret',
    name: 'Set Quà Tặng MQ Signature Heritage',
    brand: 'MQ Perfume',
    gender: 'unisex',
    category: 'set-qua-tang',
    description:
      'Hộp quà thiết kế riêng màu xanh olive ép kim champagne gồm 1 chai chính thức và 2 ống chiết du lịch tiện lợi, kèm thiệp chúc mừng cá nhân hóa.',
    scentFamily: 'Hương gỗ hổ phách & Cam chanh Địa Trung Hải',
    style: 'Sang trọng, Quà tặng cao cấp, Kỷ niệm',
    usageGuide:
      'Sử dụng chai lớn tại nhà và mang theo 2 ống xịt du lịch 10ml khi công tác hoặc dự tiệc.',
    topNotes: 'Cam Bergamot, Bạch đậu khấu, Tiêu hồng',
    middleNotes: 'Hoa cam Neroli, Trà trắng, Gỗ tuyết tùng',
    baseNotes: 'Gỗ đàn hương, Long diên hương, Xạ hương êm dịu',
    imageUrl: STUDIO_IMAGES.gift,
    price10ml: 550000,
    price50ml: 2890000,
    price100ml: 4490000,
    originalPrice100ml: 4990000,
    stock10ml: 12,
    stock50ml: 9,
    stock100ml: 10,
    isBestSeller: false,
    isNew: true,
    isLuxury: true,
    isGiftSet: true,
    isOnSale: true,
  },
  {
    id: 'mq-discovery-unisex-set',
    name: 'Set Quà Tặng Discovery Unisex Luxe',
    brand: 'MQ Perfume',
    gender: 'unisex',
    category: 'set-qua-tang',
    description:
      'Bộ sưu tập trải nghiệm mùi hương tuyển chọn dành riêng cho người yêu nước hoa niche, giúp thay đổi khí chất linh hoạt theo từng dịp.',
    scentFamily: 'Đa tầng: Gỗ trầm, Hoa cỏ & Biển mộc',
    style: 'Tinh tế, Khám phá, Quà tặng doanh nhân',
    usageGuide:
      'Trải nghiệm từng mùi hương vào các thời điểm khác nhau trong ngày để tìm ra dấu ấn cá nhân.',
    topNotes: 'Cam Bergamot, Muối biển, Nghệ tây',
    middleNotes: 'Hoa hồng Damascus, Hoa diên vĩ, Xô thơm',
    baseNotes: 'Đàn hương, Trầm hương, Xạ hương trắng',
    imageUrl: STUDIO_IMAGES.gift,
    price10ml: 490000,
    price50ml: 1590000,
    price100ml: 2390000,
    originalPrice100ml: 2690000,
    stock10ml: 16,
    stock50ml: 10,
    stock100ml: 8,
    isBestSeller: false,
    isNew: true,
    isLuxury: false,
    isGiftSet: true,
    isOnSale: true,
  },
];

export async function seedCatalogToFirestore(forceOverwrite = false): Promise<number> {
  const productsCol = collection(db, 'products');
  if (!forceOverwrite) {
    try {
      const snap = await getDocs(productsCol);
      if (snap.size > 0) {
        // Check if legacy generic or pre-PDF bottle:// image URLs are stored and migrate them seamlessly
        const needsSync = snap.docs.some((d) => {
          const url = String(d.data().imageUrl || '');
          const official = OFFICIAL_CATALOG.find((item) => item.id === d.id);
          if (official && official.imageUrl.includes('/perfumes/') && url !== official.imageUrl && !url.startsWith('data:') && !url.startsWith('http')) {
            return true;
          }
          return (
            url.includes('perfume_mens_noir') ||
            url.includes('perfume_womens_lumiere') ||
            url.includes('perfume_unisex_apothecary')
          );
        });
        if (!needsSync) return 0;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  }

  const batch = writeBatch(db);
  for (const item of OFFICIAL_CATALOG) {
    const ref = doc(db, 'products', item.id);
    const payload: Record<string, unknown> = {
      id: item.id,
      name: item.name,
      brand: item.brand,
      gender: item.gender,
      category: item.category,
      description: item.description,
      scentFamily: item.scentFamily,
      style: item.style,
      usageGuide: item.usageGuide,
      topNotes: item.topNotes,
      middleNotes: item.middleNotes,
      baseNotes: item.baseNotes,
      imageUrl: item.imageUrl,
      price10ml: item.price10ml,
      price50ml: item.price50ml,
      price100ml: item.price100ml,
      stock10ml: item.stock10ml,
      stock50ml: item.stock50ml,
      stock100ml: item.stock100ml,
      isBestSeller: item.isBestSeller,
      isNew: item.isNew,
      isLuxury: item.isLuxury,
      isGiftSet: item.isGiftSet,
      isOnSale: item.isOnSale,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (typeof item.originalPrice100ml === 'number') {
      payload.originalPrice100ml = item.originalPrice100ml;
    }
    batch.set(ref, payload);
  }

  try {
    await batch.commit();
    return OFFICIAL_CATALOG.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function generateSampleTestDataset(currentProducts: Product[]): Promise<void> {
  const catalog = currentProducts.length > 0 ? currentProducts : OFFICIAL_CATALOG;
  const batch = writeBatch(db);
  const sources: TrafficSource[] = ['google', 'facebook', 'tiktok', 'instagram', 'direct'];
  const devices: DeviceType[] = ['mobile', 'desktop', 'tablet'];
  const statuses: OrderStatus[] = ['da_giao', 'da_giao', 'dang_giao', 'da_xac_nhan', 'cho_xac_nhan', 'da_huy'];
  const payments: PaymentMethod[] = ['cod', 'bank_transfer', 'momo'];

  const sampleCustomers = [
    { name: 'Nguyễn Minh Anh', phone: '0905123456', addr: '120 Nguyễn Huệ, Quy Nhơn, Gia Lai' },
    { name: 'Trần Gia Bảo', phone: '0914234567', addr: '45 Trần Phú, Pleiku, Gia Lai' },
    { name: 'Lê Thảo Vy', phone: '0987654321', addr: '88 Lê Lợi, Quận 1, TP. Hồ Chí Minh' },
    { name: 'Phạm Hoàng Nam', phone: '0932111222', addr: '19 Hai Bà Trưng, Hoàn Kiếm, Hà Nội' },
    { name: 'Võ Ngọc Hân', phone: '0978555666', addr: '210 Bạch Đằng, Hải Châu, Đà Nẵng' },
  ];

  for (let i = 0; i < 8; i++) {
    const cust = sampleCustomers[i % sampleCustomers.length];
    const prod = catalog[(i * 3) % catalog.length];
    const vol = i % 3 === 0 ? 100 : i % 3 === 1 ? 50 : 10;
    const price = vol === 100 ? prod.price100ml : vol === 50 ? prod.price50ml : prod.price10ml;
    const qty = i % 2 === 0 ? 1 : 2;
    const subtotal = price * qty;
    const shippingFee = subtotal >= 2000000 ? 0 : 30000;
    const totalAmount = subtotal + shippingFee;
    const orderCode = `TESTMQ-${1001 + i}`;
    const orderId = generateSafeId('sample_ord');
    const status = statuses[i % statuses.length];
    const paymentMethod = payments[i % payments.length];

    batch.set(doc(db, 'orders', orderId), {
      orderCode,
      customerUid: 'sample_customer',
      customerName: `[MẪU] ${cust.name}`,
      customerPhone: cust.phone,
      customerEmail: 'sample@mqperfume.vn',
      shippingAddress: cust.addr,
      paymentMethod,
      itemSummary: `${prod.name} (${vol}ml) x${qty}`,
      items: [
        {
          productId: prod.id,
          productName: prod.name,
          brand: prod.brand,
          volumeMl: vol,
          price,
          quantity: qty,
        },
      ],
      totalQuantity: qty,
      subtotal,
      shippingFee,
      discount: 0,
      totalAmount,
      status,
      note: 'Đơn hàng mẫu kiểm thử hệ thống',
      isSampleData: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'order_tracking', orderCode), {
      orderCode,
      status,
      totalAmount,
      totalQuantity: qty,
      paymentMethod,
      isSampleData: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const sessId = `sample_sess_${i % 5}`;
    const src = sources[i % sources.length];
    const dev = devices[i % devices.length];
    batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
      sessionId: sessId,
      eventType: 'page_view',
      source: src,
      device: dev,
      isSampleData: true,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
      sessionId: sessId,
      eventType: 'view_item',
      productId: prod.id,
      productName: prod.name,
      source: src,
      device: dev,
      amount: price,
      isSampleData: true,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
      sessionId: sessId,
      eventType: 'add_to_cart',
      productId: prod.id,
      productName: `${prod.name} (${vol}ml)`,
      source: src,
      device: dev,
      amount: price,
      isSampleData: true,
      createdAt: serverTimestamp(),
    });
    if (status !== 'da_huy') {
      batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
        sessionId: sessId,
        eventType: 'purchase',
        productId: prod.id,
        productName: prod.name,
        orderCode,
        source: src,
        device: dev,
        amount: totalAmount,
        isSampleData: true,
        createdAt: serverTimestamp(),
      });
    }
  }

  for (let j = 0; j < 12; j++) {
    const prod = catalog[j % catalog.length];
    const sessId = `sample_browse_${j % 7}`;
    const src = sources[j % sources.length];
    const dev = devices[j % devices.length];
    batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
      sessionId: sessId,
      eventType: 'page_view',
      source: src,
      device: dev,
      isSampleData: true,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'analytics_events', generateSafeId('sample_evt')), {
      sessionId: sessId,
      eventType: 'view_item',
      productId: prod.id,
      productName: prod.name,
      source: src,
      device: dev,
      amount: prod.price100ml,
      isSampleData: true,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'orders/analytics_events');
  }
}

export async function clearSampleTestDataset(): Promise<void> {
  try {
    const batch = writeBatch(db);
    const sampleOrders = await getDocs(query(collection(db, 'orders'), where('isSampleData', '==', true)));
    for (const d of sampleOrders.docs) {
      batch.delete(d.ref);
      const code = d.data().orderCode;
      if (typeof code === 'string' && code.length > 0) {
        batch.delete(doc(db, 'order_tracking', code));
      }
    }
    const sampleEvents = await getDocs(query(collection(db, 'analytics_events'), where('isSampleData', '==', true)));
    for (const d of sampleEvents.docs) {
      batch.delete(d.ref);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'orders/analytics_events');
  }
}
