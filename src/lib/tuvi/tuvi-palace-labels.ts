/** Vietnamese label mappings for iztro Tử Vi Đẩu Số (Zi Wei Dou Shu) */

/** 12 palace names: simplified Chinese (iztro) → Vietnamese */
export const PALACE_VI_NAMES: Record<string, string> = {
  '命宫': 'Mệnh',
  '兄弟': 'Huynh Đệ',
  '夫妻': 'Phu Thê',
  '子女': 'Tử Tức',
  '财帛': 'Tài Bạch',
  '疾厄': 'Tật Ách',
  '迁移': 'Thiên Di',
  '仆役': 'Nô Bộc',
  '官禄': 'Quan Lộc',
  '田宅': 'Điền Trạch',
  '福德': 'Phúc Đức',
  '父母': 'Phụ Mẫu',
};

/** 14 major star names: simplified Chinese → Vietnamese */
export const MAJOR_STAR_VI_NAMES: Record<string, string> = {
  '紫微': 'Tử Vi',
  '天机': 'Thiên Cơ',
  '太阳': 'Thái Dương',
  '武曲': 'Vũ Khúc',
  '天同': 'Thiên Đồng',
  '廉贞': 'Liêm Trinh',
  '天府': 'Thiên Phủ',
  '太阴': 'Thái Âm',
  '贪狼': 'Tham Lang',
  '巨门': 'Cự Môn',
  '天相': 'Thiên Tướng',
  '天梁': 'Thiên Lương',
  '七杀': 'Thất Sát',
  '破军': 'Phá Quân',
};

/** 12 earthly-branch hour labels for birth hour selection (index 0–11) */
export const HOUR_LABELS: { label: string; range: string }[] = [
  { label: 'Tý',  range: '23:00–00:59' },
  { label: 'Sửu', range: '01:00–02:59' },
  { label: 'Dần', range: '03:00–04:59' },
  { label: 'Mão', range: '05:00–06:59' },
  { label: 'Thìn', range: '07:00–08:59' },
  { label: 'Tỵ',  range: '09:00–10:59' },
  { label: 'Ngọ', range: '11:00–12:59' },
  { label: 'Mùi', range: '13:00–14:59' },
  { label: 'Thân', range: '15:00–16:59' },
  { label: 'Dậu', range: '17:00–18:59' },
  { label: 'Tuất', range: '19:00–20:59' },
  { label: 'Hợi', range: '21:00–22:59' },
];

/** Five-elements class: Chinese label → Vietnamese */
export const FIVE_ELEMENTS_VI: Record<string, string> = {
  '水二局': 'Thủy Nhị Cục',
  '木三局': 'Mộc Tam Cục',
  '金四局': 'Kim Tứ Cục',
  '土五局': 'Thổ Ngũ Cục',
  '火六局': 'Hỏa Lục Cục',
};
