# Changelog

## [2026-03-05]
### Added
- Tính năng Thần Số Học Cặp Đôi (Phân tích duyên phận 2 người).
- Tính năng Thần Số Học Đặt Tên (Gợi ý định danh cho bé theo ngũ hành và điền khuyết).
- Mật ngữ Tử Vi: Chia nhỏ luận giải thành các Tab (Tổng Quan, Đường Đời, Nhân Duyên...) và bổ sung Dự báo Vận Hạn Lưu Niên (Năm nay & Năm sau).
- Hiệu ứng âm thanh (Mystic Bell) khi click "Bước Vào" và chọn thẻ bài Tarot.
- Tính năng Tải Chiếu Thư (Download Image) cho cả 3 chức năng Tarot, Tử Vi, Thần Số Học, có dán watermark Tarot VN.

### Changed
- Giao diện lưới Thần Số Học được tinh chỉnh để ẩn hồ sơ cá nhân khi xem Cặp Đôi hoặc Đặt Tên.

### Fixed
- Lỗi `html2canvas` `oklab` bằng cách chuyển sang thư viện `html-to-image`.
- Lỗi AI Tử Vi không coi theo năm, đã fix prompt để ép tính lưu niên năm.
- Lỗi Thần Số Cặp Đôi bị đọc nhầm thành Đơn, đã fix pipeline params trong API route.
