/**
 * Nạp Âm (纳音) lookup table — maps each pair of Can Chi (2-year cycle) to its
 * Five Elements variant. There are 60 Can Chi combinations forming 30 Nạp Âm pairs.
 *
 * Reference: Traditional Nạp Âm Ngũ Hành table.
 */

const NAP_AM_TABLE: Record<string, string> = {
    // Giáp Tý, Ất Sửu
    '甲子': '海中金', '乙丑': '海中金',     // Hải Trung Kim
    // Bính Dần, Đinh Mão
    '丙寅': '炉中火', '丁卯': '炉中火',     // Lô Trung Hỏa
    // Mậu Thìn, Kỷ Tỵ
    '戊辰': '大林木', '己巳': '大林木',     // Đại Lâm Mộc
    // Canh Ngọ, Tân Mùi
    '庚午': '路旁土', '辛未': '路旁土',     // Lộ Bàng Thổ
    // Nhâm Thân, Quý Dậu
    '壬申': '剑锋金', '癸酉': '剑锋金',     // Kiếm Phong Kim
    // Giáp Tuất, Ất Hợi
    '甲戌': '山头火', '乙亥': '山头火',     // Sơn Đầu Hỏa
    // Bính Tý, Đinh Sửu
    '丙子': '涧下水', '丁丑': '涧下水',     // Giản Hạ Thủy
    // Mậu Dần, Kỷ Mão
    '戊寅': '城头土', '己卯': '城头土',     // Thành Đầu Thổ
    // Canh Thìn, Tân Tỵ
    '庚辰': '白蜡金', '辛巳': '白蜡金',     // Bạch Lạp Kim
    // Nhâm Ngọ, Quý Mùi
    '壬午': '杨柳木', '癸未': '杨柳木',     // Dương Liễu Mộc
    // Giáp Thân, Ất Dậu
    '甲申': '泉中水', '乙酉': '泉中水',     // Tuyền Trung Thủy
    // Bính Tuất, Đinh Hợi
    '丙戌': '屋上土', '丁亥': '屋上土',     // Ốc Thượng Thổ
    // Mậu Tý, Kỷ Sửu
    '戊子': '霹雳火', '己丑': '霹雳火',     // Tích Lịch Hỏa
    // Canh Dần, Tân Mão
    '庚寅': '松柏木', '辛卯': '松柏木',     // Tùng Bách Mộc
    // Nhâm Thìn, Quý Tỵ
    '壬辰': '长流水', '癸巳': '长流水',     // Trường Lưu Thủy
    // Giáp Ngọ, Ất Mùi
    '甲午': '沙中金', '乙未': '沙中金',     // Sa Trung Kim
    // Bính Thân, Đinh Dậu
    '丙申': '山下火', '丁酉': '山下火',     // Sơn Hạ Hỏa
    // Mậu Tuất, Kỷ Hợi
    '戊戌': '平地木', '己亥': '平地木',     // Bình Địa Mộc
    // Canh Tý, Tân Sửu
    '庚子': '壁上土', '辛丑': '壁上土',     // Bích Thượng Thổ
    // Nhâm Dần, Quý Mão
    '壬寅': '金箔金', '癸卯': '金箔金',     // Kim Bạch Kim
    // Giáp Thìn, Ất Tỵ
    '甲辰': '覆灯火', '乙巳': '覆灯火',     // Phú Đăng Hỏa
    // Bính Ngọ, Đinh Mùi
    '丙午': '天河水', '丁未': '天河水',     // Thiên Hà Thủy
    // Mậu Thân, Kỷ Dậu
    '戊申': '大驿土', '己酉': '大驿土',     // Đại Dịch Thổ
    // Canh Tuất, Tân Hợi
    '庚戌': '钗钏金', '辛亥': '钗钏金',     // Thoa Xuyến Kim
    // Nhâm Tý, Quý Sửu
    '壬子': '桑柘木', '癸丑': '桑柘木',     // Tang Đố Mộc
    // Giáp Dần, Ất Mão
    '甲寅': '大溪水', '乙卯': '大溪水',     // Đại Khê Thủy
    // Bính Thìn, Đinh Tỵ
    '丙辰': '沙中土', '丁巳': '沙中土',     // Sa Trung Thổ
    // Mậu Ngọ, Kỷ Mùi
    '戊午': '天上火', '己未': '天上火',     // Thiên Thượng Hỏa
    // Canh Thân, Tân Dậu
    '庚申': '石榴木', '辛酉': '石榴木',     // Thạch Lựu Mộc
    // Nhâm Tuất, Quý Hợi
    '壬戌': '大海水', '癸亥': '大海水',     // Đại Hải Thủy
};

/** Chinese → Vietnamese Nạp Âm translation */
const NAP_AM_VI: Record<string, string> = {
    '海中金': 'Hải Trung Kim',
    '炉中火': 'Lô Trung Hỏa',
    '大林木': 'Đại Lâm Mộc',
    '路旁土': 'Lộ Bàng Thổ',
    '剑锋金': 'Kiếm Phong Kim',
    '山头火': 'Sơn Đầu Hỏa',
    '涧下水': 'Giản Hạ Thủy',
    '城头土': 'Thành Đầu Thổ',
    '白蜡金': 'Bạch Lạp Kim',
    '杨柳木': 'Dương Liễu Mộc',
    '泉中水': 'Tuyền Trung Thủy',
    '屋上土': 'Ốc Thượng Thổ',
    '霹雳火': 'Tích Lịch Hỏa',
    '松柏木': 'Tùng Bách Mộc',
    '长流水': 'Trường Lưu Thủy',
    '沙中金': 'Sa Trung Kim',
    '山下火': 'Sơn Hạ Hỏa',
    '平地木': 'Bình Địa Mộc',
    '壁上土': 'Bích Thượng Thổ',
    '金箔金': 'Kim Bạch Kim',
    '覆灯火': 'Phú Đăng Hỏa',
    '天河水': 'Thiên Hà Thủy',
    '大驿土': 'Đại Dịch Thổ',
    '钗钏金': 'Thoa Xuyến Kim',
    '桑柘木': 'Tang Đố Mộc',
    '大溪水': 'Đại Khê Thủy',
    '沙中土': 'Sa Trung Thổ',
    '天上火': 'Thiên Thượng Hỏa',
    '石榴木': 'Thạch Lựu Mộc',
    '大海水': 'Đại Hải Thủy',
};

/**
 * Get the Nạp Âm (纳音) in Vietnamese from the year's Heavenly Stem + Earthly Branch.
 *
 * @param yearlyCanChi Array of [HeavenlyStem, EarthlyBranch] e.g. ['癸', '酉']
 * @returns Vietnamese Nạp Âm string, e.g. "Kiếm Phong Kim"
 */
export function getNapAm(yearlyCanChi: [string, string]): string {
    const key = yearlyCanChi[0] + yearlyCanChi[1]; // e.g. '癸酉'
    const chinese = NAP_AM_TABLE[key];
    if (!chinese) return '';
    return NAP_AM_VI[chinese] ?? chinese;
}
