export interface WorldYearMeaning {
    theme: string;       // Chủ đề bao trùm cả năm
    globalTrends: string[];  // Xu hướng tích cực toàn cầu / cơ hội
    globalRisks: string[];   // Nguy cơ tiềm ẩn / vấn đề nổi cộm
    advice: string;      // Lời khuyên chung cho tất cả mọi người trong năm này
}

/**
 * World Year meanings — describes COLLECTIVE global energy/trends, NOT personal traits.
 * Each year's energy affects everyone universally, regardless of personal numbers.
 * Source: Pythagorean numerology world year interpretations.
 */
export const WORLD_YEAR_MEANINGS: Record<number, WorldYearMeaning> = {
    1: {
        theme: 'Năm Khởi Đầu & Tái Thiết Toàn Cầu',
        globalTrends: [
            'Làn sóng đổi mới, cải cách và các ý tưởng tiên phong bùng nổ khắp nơi',
            'Cá nhân được khuyến khích khẳng định lập trường và tự mình dẫn đầu',
            'Cơ hội lớn cho những ai dám khởi nghiệp, ra quyết định và hành động trước',
        ],
        globalRisks: [
            'Chủ nghĩa cá nhân và bản ngã tập thể leo thang — dễ nổ ra xung đột lãnh đạo',
            'Thế giới thiếu hợp tác: mỗi bên muốn "dẫn đầu" theo cách riêng',
            'Áp lực "phải làm mới" có thể dẫn đến thay đổi vội vàng chưa suy xét kỹ',
        ],
        advice:
            'Năm 1 cần bạn chủ động — ai ngồi chờ cơ hội sẽ bị bỏ lại phía sau. Khởi đầu những gì bạn đã trì hoãn, nhưng hãy lãnh đạo bằng tầm nhìn, không phải bản ngã.',
    },
    2: {
        theme: 'Năm Ngoại Giao & Hàn Gắn Mối Quan Hệ',
        globalTrends: [
            'Xu hướng hợp tác, liên minh và tìm kiếm tiếng nói chung nổi lên mạnh mẽ',
            'Nhân loại nhạy cảm hơn với cảm xúc — lắng nghe và thấu cảm được đề cao',
            'Các phong trào hòa bình, hòa giải và ngoại giao đạt bước tiến đáng kể',
        ],
        globalRisks: [
            'Thiếu quyết đoán ở cấp vĩ mô — các quyết định lớn bị trì hoãn và tranh cãi',
            'Mâu thuẫn âm ỉ trong các cặp đôi, đối tác và liên minh dễ bùng phát',
            'Xu hướng phụ thuộc và né tránh đối đầu dù cần thiết',
        ],
        advice:
            'Đây là năm lắng nghe nhiều hơn nói. Nuôi dưỡng các mối quan hệ quan trọng và học cách nhượng bộ thông minh — không phải yếu đuối mà là khôn ngoan.',
    },
    3: {
        theme: 'Năm Sáng Tạo & Biểu Đạt Tập Thể',
        globalTrends: [
            'Văn hóa, nghệ thuật và truyền thông sáng tạo bùng nổ trên toàn cầu',
            'Không khí lạc quan, vui vẻ và giao tiếp cởi mở lan tỏa rộng khắp',
            'Những ý tưởng sáng tạo và đột phá truyền thông được đón nhận nồng nhiệt',
        ],
        globalRisks: [
            'Thế giới dễ bị phân tâm bởi giải trí và thông tin nông cạn',
            'Nguy cơ bong bóng truyền thông — tin tức nhanh nhưng thiếu chiều sâu',
            'Cảm xúc tập thể dao động thất thường, dễ bị kích động bởi tin đồn',
        ],
        advice:
            'Năm 3 phù hợp để bày tỏ ý tưởng, giao lưu kết nối và theo đuổi sự sáng tạo. Nhưng đừng để không khí lạc quan bề mặt che lấp những vấn đề sâu xa cần giải quyết.',
    },
    4: {
        theme: 'Năm Xây Dựng & Đặt Nền Móng Thực Tiễn',
        globalTrends: [
            'Tập trung vào hạ tầng, ổn định và kế hoạch dài hạn trên toàn thế giới',
            'Giá trị của lao động chăm chỉ, kỷ luật và trách nhiệm được tái khẳng định',
            'Các hệ thống, quy trình và cấu trúc mới được thiết lập để phát triển bền vững',
        ],
        globalRisks: [
            'Tăng trưởng chậm và thiếu linh hoạt — thế giới có thể trở nên quá cứng nhắc',
            'Áp lực làm việc quá sức ở cấp độ toàn cầu — kiệt sức trở thành vấn đề',
            'Bảo thủ và kháng cự thay đổi dù thay đổi là cần thiết',
        ],
        advice:
            'Đừng tìm kiếm đường tắt — năm 4 thưởng cho sự kiên định và nỗ lực bền bỉ. Tập trung xây những nền tảng sẽ trụ vững trong nhiều năm tới.',
    },
    5: {
        theme: 'Năm Biến Động & Tự Do Tập Thể',
        globalTrends: [
            'Làn sóng thay đổi lớn — địa chính trị, công nghệ và xã hội dịch chuyển nhanh',
            'Phong trào đòi tự do, quyền cá nhân và sự đa dạng được khuếch đại',
            'Cơ hội cho những ai linh hoạt, thích nghi và dám thử nghiệm điều mới',
        ],
        globalRisks: [
            'Bất ổn và khó đoán trước lan tràn — thị trường, xã hội đều dễ biến động',
            'Hành động bốc đồng tập thể — quyết định vội vàng mà chưa cân nhắc hậu quả',
            'Quá nhiều thứ xảy ra cùng lúc gây ra trạng thái choáng ngợp và phân tán',
        ],
        advice:
            'Năm 5 không dành cho những ai muốn ổn định bằng mọi giá. Hãy trang bị sự linh hoạt, đón nhận sự không chắc chắn và chuẩn bị tâm thế thích nghi nhanh.',
    },
    6: {
        theme: 'Năm Trách Nhiệm & Hàn Gắn Cộng Đồng',
        globalTrends: [
            'Trách nhiệm xã hội, từ thiện và chăm sóc cộng đồng lên ngôi',
            'Gia đình, nhà cửa và không gian sống được coi trọng và đầu tư hơn',
            'Phong trào môi trường và chăm sóc Trái Đất lan rộng trên quy mô lớn',
        ],
        globalRisks: [
            'Can thiệp quá mức vào cuộc sống cá nhân dưới danh nghĩa "vì cộng đồng"',
            'Gánh nặng chăm sóc tập thể có thể dẫn đến kiệt sức của những người hy sinh',
            'Chủ nghĩa hoàn hảo xã hội — phán xét lẫn nhau và kỳ vọng không thực tế',
        ],
        advice:
            'Năm 6 kêu gọi lòng trắc ẩn và trách nhiệm — hãy chăm sóc những người xung quanh nhưng đừng quên tự chăm sóc bản thân trước.',
    },
    7: {
        theme: 'Năm Chiêm Nghiệm & Tìm Kiếm Chân Lý',
        globalTrends: [
            'Làn sóng tâm linh, triết học và khoa học sâu sắc được đón nhận rộng rãi',
            'Nhân loại đặt câu hỏi về ý nghĩa, sự thật và mục đích sống nhiều hơn bao giờ',
            'Nghiên cứu học thuật, bí ẩn và khám phá tri thức được đầu tư và chú trọng',
        ],
        globalRisks: [
            'Xu hướng cô lập, rút lui và ngại giao tiếp xã hội tăng cao toàn cầu',
            'Hoài nghi và mất niềm tin vào hệ thống, tổ chức và nhà lãnh đạo',
            'Thiếu minh bạch — bí mật và thông tin sai lệch có thể gây ra khủng hoảng niềm tin',
        ],
        advice:
            'Năm 7 không phải năm cho hành động ồn ào — hãy suy ngẫm, học hỏi và đào sâu vào chiều nội tâm. Sự thật được tìm thấy trong im lặng và chiêm nghiệm.',
    },
    8: {
        theme: 'Năm Quyền Lực & Thịnh Vượng Tập Thể',
        globalTrends: [
            'Kinh tế toàn cầu lấy lại đà tăng trưởng, cơ hội đầu tư và tài chính mở ra',
            'Những nhà lãnh đạo mạnh mẽ và có tầm nhìn nổi lên định hình lại thế giới',
            'Thành công, hiệu quả và kết quả đo lường được đặt lên ưu tiên hàng đầu',
        ],
        globalRisks: [
            'Tập trung quyền lực quá mức — khoảng cách giàu nghèo có nguy cơ gia tăng',
            'Chủ nghĩa vật chất tập thể — đánh giá con người qua thành công và tiền bạc',
            'Áp lực thành tích gây ra căng thẳng và kiệt sức ở cấp độ toàn xã hội',
        ],
        advice:
            'Năm 8 là cơ hội lớn về tài chính và sự nghiệp — nhưng hãy dùng quyền lực có trách nhiệm. Thành công bền vững đến từ việc nâng đỡ người khác, không phải đạp lên họ.',
    },
    9: {
        theme: 'Năm Hoàn Thành & Chuyển Hóa Tập Thể',
        globalTrends: [
            'Chu kỳ lớn kết thúc — nhân loại buông bỏ những gì không còn phục vụ tương lai',
            'Lòng trắc ẩn, nhân đạo và tình yêu thương vô điều kiện được khuếch đại',
            'Các cuộc cách mạng xã hội và tinh thần đạt đến điểm chín muồi quan trọng',
        ],
        globalRisks: [
            'Đau đớn tập thể khi buông bỏ — mất mát, kết thúc và chia tay ở quy mô lớn',
            'Cảm giác mất phương hướng khi cũ tan rã nhưng mới chưa hình thành rõ',
            'Dễ rơi vào trạng thái lý tưởng hóa hoặc tuẫn đạo tập thể không thực tế',
        ],
        advice:
            'Năm 9 kêu gọi sự tha thứ và buông bỏ — cá nhân và tập thể đều cần thanh lọc. Đừng cố giữ những gì đã hết thời. Sự hoàn thành đẹp đẽ là nền tảng cho chu kỳ mới.',
    },
};
