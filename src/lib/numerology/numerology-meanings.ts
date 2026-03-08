export interface NumerologyMeaning {
  keyword: string;
  positives: string[];
  negatives: string[];
}

/**
 * Pythagorean numerology meanings in Vietnamese (1–9, 11, 22, 33).
 * Verified against: UBC numerology reference, numerology.center, centreofexcellence.com,
 * mattbeech.com, creativenumerology.com, mindbodygreen.com (March 2026).
 */
export const NUMEROLOGY_MEANINGS: Record<number, NumerologyMeaning> = {
  1: {
    keyword: 'Lãnh đạo & Tiên phong',
    positives: [
      'Ý chí mạnh mẽ, quyết đoán và dũng cảm',
      'Sáng tạo, tiên phong — thích khởi đầu điều mới',
      'Độc lập, tự chủ và có tầm nhìn rõ ràng',
    ],
    negatives: [
      'Dễ trở nên ích kỷ, bảo thủ và độc đoán',
      'Khó lắng nghe hoặc hợp tác với người khác',
      'Có xu hướng kiêu ngạo và thiếu kiên nhẫn',
    ],
  },
  2: {
    keyword: 'Hòa hợp & Đồng hành',
    positives: [
      'Nhạy cảm, thấu cảm sâu sắc với cảm xúc người khác',
      'Khéo léo ngoại giao, giỏi hòa giải mâu thuẫn',
      'Trung thành, đáng tin và chu đáo trong quan hệ',
    ],
    negatives: [
      'Thiếu quyết đoán, hay do dự trong lựa chọn',
      'Dễ bị tổn thương và phụ thuộc cảm xúc vào người khác',
      'Né tránh xung đột đến mức hi sinh chính mình',
    ],
  },
  3: {
    keyword: 'Sáng tạo & Biểu đạt',
    positives: [
      'Tài năng nghệ thuật và khả năng giao tiếp xuất sắc',
      'Lạc quan, vui tươi — truyền cảm hứng cho người xung quanh',
      'Trí tưởng tượng phong phú và óc hài hước duyên dáng',
    ],
    negatives: [
      'Dễ phân tán, khó tập trung hoàn thành dự án',
      'Có thể hời hợt và quá chú trọng hình ảnh bề ngoài',
      'Trì hoãn và thiếu kỷ luật khi không có hứng thú',
    ],
  },
  4: {
    keyword: 'Xây dựng & Bền vững',
    positives: [
      'Chăm chỉ, kỷ luật cao — đặt nền móng vững chắc',
      'Có tổ chức và tư duy hệ thống, đáng tin cậy',
      'Thực tế, tận tụy và có trách nhiệm cao',
    ],
    negatives: [
      'Cứng nhắc, khó thích nghi khi hoàn cảnh thay đổi',
      'Quá bảo thủ, dễ mắc kẹt trong khuôn khổ',
      'Xu hướng workaolic, bỏ quên cảm xúc và quan hệ',
    ],
  },
  5: {
    keyword: 'Tự do & Phiêu lưu',
    positives: [
      'Linh hoạt, thích nghi nhanh với mọi thay đổi',
      'Tò mò, đa tài và cuốn hút người đối diện',
      'Dũng cảm khám phá điều mới, có tinh thần phiêu lưu',
    ],
    negatives: [
      'Bốc đồng, thiếu kiên định — ra quyết định vội vàng',
      'Khó cam kết lâu dài trong tình cảm hoặc công việc',
      'Dễ buông thả, chạy theo kích thích tức thời',
    ],
  },
  6: {
    keyword: 'Trách nhiệm & Yêu thương',
    positives: [
      'Tận tâm, chu đáo với gia đình và cộng đồng',
      'Ấm áp, giàu lòng trắc ẩn và có khiếu thẩm mỹ',
      'Người hòa giải tự nhiên — mang lại bình hòa cho môi trường',
    ],
    negatives: [
      'Lo lắng thái quá, dễ kiểm soát hoặc áp đặt người thân',
      'Hy sinh bản thân đến mức kiệt sức và oán giận ngầm',
      'Khó chấp nhận sự không hoàn hảo ở người khác',
    ],
  },
  7: {
    keyword: 'Trí tuệ & Chiều sâu',
    positives: [
      'Sắc bén trong phân tích, tìm kiếm sự thật đến tận cùng',
      'Trực giác mạnh, nhìn thấu bản chất vấn đề',
      'Kiên định, độc lập trong tư duy và tinh thần',
    ],
    negatives: [
      'Khép kín, ngại chia sẻ — dễ bị coi là xa cách',
      'Hoài nghi, khó tin tưởng và cô lập bản thân',
      'Hay lạc vào suy nghĩ nội tâm, tránh xa thực tế',
    ],
  },
  8: {
    keyword: 'Quyền lực & Thịnh vượng',
    positives: [
      'Tham vọng, quyết tâm và năng lực lãnh đạo mạnh mẽ',
      'Tài năng quản lý tài chính và xây dựng sự nghiệp',
      'Bền bỉ, không bỏ cuộc dù đối mặt với thử thách',
    ],
    negatives: [
      'Dễ bị ám ảnh bởi tiền bạc, địa vị và quyền kiểm soát',
      'Bỏ bê cảm xúc và các mối quan hệ vì công việc',
      'Có thể trở nên cứng đầu và lạm dụng quyền lực',
    ],
  },
  9: {
    keyword: 'Nhân đạo & Hoàn thiện',
    positives: [
      'Từ bi, rộng lượng và vị tha với nhân loại',
      'Tầm nhìn rộng, sẵn sàng cống hiến vì điều lớn hơn bản thân',
      'Sáng tạo và có chiều sâu tâm hồn hiếm thấy',
    ],
    negatives: [
      'Khó buông bỏ quá khứ — dễ chìm trong nỗi đau lâu ngày',
      'Lý tưởng hóa quá mức, mang gánh nặng cảm xúc người khác',
      'Bất ổn tài chính vì quá hào phóng hoặc thiếu tập trung',
    ],
  },
  11: {
    keyword: 'Trực giác thiêng liêng',
    positives: [
      'Trực giác phi thường — nhận biết điều người khác không thấy',
      'Có khả năng truyền cảm hứng và khai sáng người xung quanh',
      'Nhạy cảm sâu sắc với năng lượng và cảm xúc',
    ],
    negatives: [
      'Căng thẳng nội tâm cao, dễ lo âu và bất an mãn tính',
      'Áp lực từ tiêu chuẩn quá cao so với chính mình',
      'Khó cân bằng giữa lý tưởng tâm linh và thực tại đời thường',
    ],
  },
  22: {
    keyword: 'Kiến trúc sư vĩ đại',
    positives: [
      'Khả năng biến ước mơ lớn thành hiện thực cụ thể',
      'Kết hợp tư duy tâm linh với năng lực thực thi xuất sắc',
      'Tư duy chiến lược tầm cỡ — xây dựng di sản bền vững',
    ],
    negatives: [
      'Gánh nặng trách nhiệm quá lớn, dễ bị kiệt sức',
      'Có thể độc đoán hoặc cứng nhắc khi chịu áp lực cao',
      'Cầu toàn đến mức tê liệt — sợ thất bại khi mục tiêu quá vĩ đại',
    ],
  },
  33: {
    keyword: 'Tình yêu vô điều kiện',
    positives: [
      'Yêu thương nhân loại không điều kiện, chữa lành bằng sự hiện diện',
      'Khả năng giảng dạy và nâng đỡ người khác ở cấp độ sâu nhất',
      'Sống với mục đích cao cả — truyền cảm hứng đại chúng',
    ],
    negatives: [
      'Hy sinh bản thân đến mức tự hủy hoại và kiệt sức',
      'Dễ bị lợi dụng bởi lòng tốt không giới hạn',
      'Mang gánh nặng cảm xúc của tập thể — khó phân định ranh giới',
    ],
  },
};
