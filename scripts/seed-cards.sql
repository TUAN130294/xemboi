-- Seed: 78 Rider-Waite Tarot cards with Vietnamese meanings
-- Run: wrangler d1 execute tarot-vn-db --file=scripts/seed-cards.sql --local

-- ═══════════════════════════════════════════
-- MAJOR ARCANA (id 0-21)
-- ═══════════════════════════════════════════

INSERT OR REPLACE INTO cards (id, name_en, name_vi, arcana, suit, number, image_key, meaning_upright_vi, meaning_reversed_vi, meaning_upright_en, meaning_reversed_en, keywords_vi, keywords_en) VALUES
(0, 'The Fool', 'Kẻ Khờ', 'major', NULL, 0, 'major/00-the-fool.webp',
 'Khởi đầu mới đầy hứng khởi. Bạn đang bước vào một hành trình mới với trái tim rộng mở và tinh thần phiêu lưu. Hãy tin vào bản năng và đón nhận những điều bất ngờ.',
 'Sự liều lĩnh thiếu suy nghĩ. Bạn có thể đang hành động bốc đồng hoặc bỏ qua những rủi ro rõ ràng. Hãy dừng lại và cân nhắc kỹ trước khi tiến bước.',
 'New beginnings, innocence, spontaneity, free spirit. A leap of faith into the unknown.',
 'Recklessness, risk-taking, holding back. Foolish decisions without considering consequences.',
 '["khởi đầu mới","phiêu lưu","ngây thơ","tự do","niềm tin"]',
 '["new beginnings","adventure","innocence","freedom","faith"]'),

(1, 'The Magician', 'Nhà Ảo Thuật', 'major', NULL, 1, 'major/01-the-magician.webp',
 'Bạn có đầy đủ kỹ năng và nguồn lực để hiện thực hóa ước mơ. Đây là lúc hành động với sự tập trung và quyết tâm. Vũ trụ đang ủng hộ bạn.',
 'Tài năng bị lãng phí hoặc sử dụng sai mục đích. Có thể ai đó đang lừa dối bạn, hoặc bạn đang tự lừa dối mình.',
 'Manifestation, resourcefulness, power, inspired action.',
 'Manipulation, poor planning, untapped talents, deception.',
 '["sáng tạo","kỹ năng","ý chí","hành động","biểu hiện"]',
 '["manifestation","skill","willpower","action","creation"]'),

(2, 'The High Priestess', 'Nữ Tư Tế', 'major', NULL, 2, 'major/02-the-high-priestess.webp',
 'Hãy lắng nghe trực giác của bạn. Câu trả lời nằm sâu bên trong — không phải ở thế giới bên ngoài. Đây là thời điểm để suy ngẫm và kết nối với bản thân.',
 'Bạn đang bỏ qua tiếng nói nội tâm. Có bí mật chưa được tiết lộ hoặc bạn đang từ chối đối mặt với sự thật.',
 'Intuition, sacred knowledge, divine feminine, the subconscious mind.',
 'Secrets, disconnected from intuition, withdrawal, silence.',
 '["trực giác","bí ẩn","nội tâm","tri thức","thiêng liêng"]',
 '["intuition","mystery","inner voice","knowledge","sacred"]'),

(3, 'The Empress', 'Hoàng Hậu', 'major', NULL, 3, 'major/03-the-empress.webp',
 'Thời kỳ sung túc và sáng tạo. Tình yêu, sắc đẹp và sự nuôi dưỡng đang bao quanh bạn. Hãy chăm sóc bản thân và những người thân yêu.',
 'Sự phụ thuộc quá mức hoặc thiếu kết nối với thiên nhiên. Bạn có thể đang bỏ bê bản thân hoặc cảm thấy sáng tạo bị tắc nghẽn.',
 'Femininity, beauty, nature, nurturing, abundance.',
 'Creative block, dependence, emptiness, neglect of self.',
 '["sung túc","sáng tạo","nuôi dưỡng","thiên nhiên","tình yêu"]',
 '["abundance","creativity","nurturing","nature","love"]'),

(4, 'The Emperor', 'Hoàng Đế', 'major', NULL, 4, 'major/04-the-emperor.webp',
 'Sức mạnh của kỷ luật và cấu trúc. Bạn cần thiết lập trật tự và đặt ra ranh giới rõ ràng. Lãnh đạo bằng sự ổn định và logic.',
 'Sự kiểm soát quá mức hoặc cứng nhắc. Bạn có thể đang áp đặt ý muốn lên người khác hoặc thiếu linh hoạt trong tư duy.',
 'Authority, structure, control, fatherhood, stability.',
 'Domination, excessive control, rigidity, lack of flexibility.',
 '["quyền lực","kỷ luật","cấu trúc","lãnh đạo","ổn định"]',
 '["authority","discipline","structure","leadership","stability"]'),

(5, 'The Hierophant', 'Giáo Hoàng', 'major', NULL, 5, 'major/05-the-hierophant.webp',
 'Tìm kiếm hướng dẫn từ truyền thống và tri thức. Đây là lúc học hỏi từ người thầy hoặc theo đuổi con đường tâm linh có hệ thống.',
 'Thách thức truyền thống và đặt câu hỏi về những niềm tin cũ. Bạn cần tìm con đường riêng thay vì tuân theo đám đông.',
 'Tradition, conformity, morality, ethics, spiritual wisdom.',
 'Rebellion, subversiveness, new approaches, personal beliefs.',
 '["truyền thống","tâm linh","hướng dẫn","đạo đức","học hỏi"]',
 '["tradition","spirituality","guidance","morality","learning"]'),

(6, 'The Lovers', 'Đôi Tình Nhân', 'major', NULL, 6, 'major/06-the-lovers.webp',
 'Tình yêu sâu sắc và sự kết hợp hài hòa. Bạn đang đứng trước một lựa chọn quan trọng — hãy chọn bằng cả trái tim và lý trí.',
 'Mất cân bằng trong mối quan hệ hoặc đang trốn tránh một quyết định khó khăn. Xung đột giữa giá trị cá nhân.',
 'Love, harmony, relationships, values alignment, choices.',
 'Disharmony, imbalance, misalignment of values, indecision.',
 '["tình yêu","lựa chọn","hài hòa","kết nối","giá trị"]',
 '["love","choices","harmony","connection","values"]'),

(7, 'The Chariot', 'Cỗ Xe', 'major', NULL, 7, 'major/07-the-chariot.webp',
 'Chiến thắng nhờ ý chí mạnh mẽ. Bạn đang kiểm soát tình hình và tiến về phía trước bất chấp khó khăn. Sự quyết tâm sẽ đưa bạn đến đích.',
 'Thiếu phương hướng hoặc mất kiểm soát. Bạn có thể đang cố ép buộc mọi thứ thay vì để chúng tự nhiên diễn ra.',
 'Control, willpower, success, action, determination.',
 'Lack of control, opposition, no direction, aggression.',
 '["chiến thắng","ý chí","quyết tâm","kiểm soát","tiến bước"]',
 '["victory","willpower","determination","control","progress"]'),

(8, 'Strength', 'Sức Mạnh', 'major', NULL, 8, 'major/08-strength.webp',
 'Sức mạnh thật sự đến từ lòng kiên nhẫn và sự dịu dàng. Bạn có khả năng vượt qua thử thách bằng sự bình tĩnh và lòng trắc ẩn.',
 'Sự tự nghi ngờ và yếu đuối nội tâm. Bạn có thể đang để nỗi sợ chi phối hoặc thiếu tự tin vào khả năng của mình.',
 'Courage, persuasion, influence, compassion, inner strength.',
 'Self-doubt, weakness, insecurity, raw emotion, lack of courage.',
 '["can đảm","kiên nhẫn","nội lực","từ bi","bình tĩnh"]',
 '["courage","patience","inner strength","compassion","calm"]'),

(9, 'The Hermit', 'Ẩn Sĩ', 'major', NULL, 9, 'major/09-the-hermit.webp',
 'Thời điểm để rút lui và tự suy ngẫm. Bạn cần không gian yên tĩnh để tìm câu trả lời bên trong. Trí tuệ đến từ sự cô đơn có chủ đích.',
 'Cô lập quá mức hoặc từ chối sự giúp đỡ. Bạn có thể đang trốn tránh thế giới thay vì tìm kiếm sự sáng suốt.',
 'Soul-searching, introspection, solitude, inner guidance.',
 'Isolation, loneliness, withdrawal, anti-social behavior.',
 '["suy ngẫm","cô đơn","trí tuệ","tìm kiếm","ánh sáng"]',
 '["introspection","solitude","wisdom","seeking","light"]'),

(10, 'Wheel of Fortune', 'Bánh Xe Vận Mệnh', 'major', NULL, 10, 'major/10-wheel-of-fortune.webp',
 'Vận may đang thay đổi theo hướng tích cực. Chu kỳ mới bắt đầu và cơ hội đang đến. Hãy sẵn sàng đón nhận những bước ngoặt bất ngờ.',
 'Vận rủi hoặc sự thay đổi không mong muốn. Bạn có thể cảm thấy mất kiểm soát trước những biến động ngoài tầm tay.',
 'Good luck, karma, life cycles, destiny, turning point.',
 'Bad luck, resistance to change, breaking cycles.',
 '["vận mệnh","thay đổi","chu kỳ","cơ hội","may mắn"]',
 '["destiny","change","cycles","opportunity","luck"]'),

(11, 'Justice', 'Công Lý', 'major', NULL, 11, 'major/11-justice.webp',
 'Sự công bằng và trung thực. Kết quả bạn nhận được phản ánh đúng những gì bạn đã gieo. Hãy hành động với sự chính trực.',
 'Sự bất công hoặc thiếu trách nhiệm. Bạn có thể đang trốn tránh hậu quả hoặc không trung thực với bản thân.',
 'Justice, fairness, truth, cause and effect, law.',
 'Unfairness, dishonesty, lack of accountability.',
 '["công bằng","sự thật","trách nhiệm","cân bằng","luật"]',
 '["justice","truth","accountability","balance","law"]'),

(12, 'The Hanged Man', 'Người Bị Treo', 'major', NULL, 12, 'major/12-the-hanged-man.webp',
 'Hãy nhìn mọi thứ từ góc độ khác. Đôi khi buông bỏ và chấp nhận tình huống hiện tại lại mang đến sự giải thoát và hiểu biết mới.',
 'Sự trì hoãn và bế tắc. Bạn đang cố chống lại điều không thể thay đổi hoặc từ chối hy sinh cần thiết.',
 'Pause, surrender, letting go, new perspectives.',
 'Delays, resistance, stalling, indecision, stagnation.',
 '["buông bỏ","góc nhìn mới","hy sinh","kiên nhẫn","giác ngộ"]',
 '["surrender","perspective","sacrifice","patience","enlightenment"]'),

(13, 'Death', 'Thần Chết', 'major', NULL, 13, 'major/13-death.webp',
 'Kết thúc để bắt đầu mới. Một chương trong cuộc đời đang khép lại, nhường chỗ cho sự chuyển đổi sâu sắc. Đây không phải kết thúc mà là tái sinh.',
 'Sự kháng cự thay đổi. Bạn đang bám víu vào quá khứ và từ chối để mọi thứ ra đi dù chúng không còn phục vụ bạn.',
 'Endings, change, transformation, transition, rebirth.',
 'Resistance to change, inability to move on, stagnation.',
 '["chuyển đổi","kết thúc","tái sinh","thay đổi","buông bỏ"]',
 '["transformation","endings","rebirth","change","letting go"]'),

(14, 'Temperance', 'Tiết Độ', 'major', NULL, 14, 'major/14-temperance.webp',
 'Sự cân bằng và hài hòa. Hãy kiên nhẫn và kết hợp các yếu tố đối lập trong cuộc sống. Con đường trung dung sẽ dẫn bạn đến thành công.',
 'Mất cân bằng và thái quá. Bạn có thể đang sống cực đoan hoặc thiếu kiên nhẫn với quá trình chữa lành.',
 'Balance, moderation, patience, purpose, harmony.',
 'Imbalance, excess, lack of patience, self-healing needed.',
 '["cân bằng","kiên nhẫn","hài hòa","điều độ","chữa lành"]',
 '["balance","patience","harmony","moderation","healing"]'),

(15, 'The Devil', 'Ác Quỷ', 'major', NULL, 15, 'major/15-the-devil.webp',
 'Sự ràng buộc và cám dỗ. Bạn có thể đang bị mắc kẹt trong thói quen xấu, mối quan hệ độc hại hoặc nỗi sợ vô hình. Nhận ra xiềng xích là bước đầu giải thoát.',
 'Giải phóng khỏi sự ràng buộc. Bạn đang bắt đầu nhận ra và thoát khỏi những gì đang giam giữ mình.',
 'Shadow self, attachment, addiction, restriction, sexuality.',
 'Releasing limiting beliefs, exploring dark thoughts, detachment.',
 '["ràng buộc","cám dỗ","bóng tối","giải phóng","nhận thức"]',
 '["bondage","temptation","shadow","liberation","awareness"]'),

(16, 'The Tower', 'Tòa Tháp', 'major', NULL, 16, 'major/16-the-tower.webp',
 'Sự đổ vỡ bất ngờ nhưng cần thiết. Những nền tảng không vững chắc đang sụp đổ để bạn có thể xây dựng lại mạnh mẽ hơn.',
 'Sợ hãi sự thay đổi hoặc cố gắng tránh né cuộc khủng hoảng không thể tránh. Bạn đang trì hoãn điều tất yếu.',
 'Sudden change, upheaval, chaos, revelation, awakening.',
 'Fear of change, averting disaster, delaying the inevitable.',
 '["đổ vỡ","thức tỉnh","thay đổi đột ngột","giải phóng","xây lại"]',
 '["upheaval","awakening","sudden change","liberation","rebuild"]'),

(17, 'The Star', 'Ngôi Sao', 'major', NULL, 17, 'major/17-the-star.webp',
 'Hy vọng và niềm tin được phục hồi. Sau bão tố, bầu trời trong trẻo đang mở ra. Đây là thời điểm chữa lành và kết nối với mục đích sống.',
 'Mất hy vọng và niềm tin. Bạn có thể đang cảm thấy vô vọng hoặc mất kết nối với khát vọng của mình.',
 'Hope, faith, purpose, renewal, spirituality, inspiration.',
 'Lack of faith, despair, disconnection, discouragement.',
 '["hy vọng","chữa lành","cảm hứng","niềm tin","tái sinh"]',
 '["hope","healing","inspiration","faith","renewal"]'),

(18, 'The Moon', 'Mặt Trăng', 'major', NULL, 18, 'major/18-the-moon.webp',
 'Thế giới ảo ảnh và vô thức. Không phải mọi thứ đều như bề ngoài. Hãy tin vào trực giác nhưng cũng cảnh giác với sự tự lừa dối.',
 'Nỗi sợ đang được giải phóng. Bạn đang bắt đầu nhìn thấy sự thật ẩn sau bức màn ảo tưởng.',
 'Illusion, fear, anxiety, subconscious, intuition.',
 'Release of fear, repressed emotion, inner confusion clearing.',
 '["ảo giác","trực giác","vô thức","nỗi sợ","bí ẩn"]',
 '["illusion","intuition","subconscious","fear","mystery"]'),

(19, 'The Sun', 'Mặt Trời', 'major', NULL, 19, 'major/19-the-sun.webp',
 'Niềm vui, thành công và sự rõ ràng. Mọi thứ đang sáng tỏ và bạn tràn đầy năng lượng tích cực. Hãy tận hưởng khoảnh khắc hạnh phúc này.',
 'Niềm vui tạm thời bị che khuất. Bạn có thể đang gặp khó khăn trong việc nhìn thấy mặt tích cực hoặc cảm thấy thiếu nhiệt huyết.',
 'Positivity, fun, warmth, success, vitality, joy.',
 'Inner child issues, feeling down, overly optimistic.',
 '["niềm vui","thành công","rõ ràng","năng lượng","hạnh phúc"]',
 '["joy","success","clarity","energy","happiness"]'),

(20, 'Judgement', 'Phán Xét', 'major', NULL, 20, 'major/20-judgement.webp',
 'Sự thức tỉnh và đánh giá lại cuộc sống. Bạn được kêu gọi để nhìn lại hành trình, tha thứ cho quá khứ và bước vào phiên bản tốt nhất của mình.',
 'Sự tự phán xét quá khắt khe hoặc từ chối học hỏi từ quá khứ. Bạn cần tha thứ cho bản thân.',
 'Judgement, rebirth, inner calling, absolution, reflection.',
 'Self-doubt, inner critic, refusal to learn, lack of self-awareness.',
 '["thức tỉnh","phán xét","tái sinh","tha thứ","kêu gọi"]',
 '["awakening","judgement","rebirth","forgiveness","calling"]'),

(21, 'The World', 'Thế Giới', 'major', NULL, 21, 'major/21-the-world.webp',
 'Hoàn thành và thành tựu trọn vẹn. Bạn đã hoàn tất một chu kỳ quan trọng. Hãy ăn mừng thành quả trước khi bắt đầu hành trình mới.',
 'Thiếu sự hoàn thiện hoặc không đạt được mục tiêu. Bạn có thể cảm thấy bế tắc gần đích hoặc sợ kết thúc.',
 'Completion, integration, accomplishment, travel, wholeness.',
 'Incompletion, shortcuts, stagnation near the finish line.',
 '["hoàn thành","thành tựu","trọn vẹn","du hành","chu kỳ"]',
 '["completion","achievement","wholeness","travel","cycle"]');

-- ═══════════════════════════════════════════
-- MINOR ARCANA: CUPS (id 22-35)
-- ═══════════════════════════════════════════

INSERT OR REPLACE INTO cards (id, name_en, name_vi, arcana, suit, number, image_key, meaning_upright_vi, meaning_reversed_vi, meaning_upright_en, meaning_reversed_en, keywords_vi, keywords_en) VALUES
(22, 'Ace of Cups', 'Át Cốc', 'minor', 'cups', 1, 'minor/cups/01-ace.webp', 'Tình yêu mới và cảm xúc tràn đầy. Trái tim bạn đang mở ra để đón nhận niềm vui, tình bạn hoặc sự sáng tạo mới.', 'Cảm xúc bị kìm nén hoặc tình yêu không được đáp lại. Bạn cần chữa lành trước khi mở lòng.', 'New love, compassion, creativity, overwhelming emotion.', 'Blocked emotions, emptiness, unrequited love.', '["tình yêu mới","cảm xúc","sáng tạo","mở lòng","niềm vui"]', '["new love","emotion","creativity","openness","joy"]'),
(23, 'Two of Cups', 'Hai Cốc', 'minor', 'cups', 2, 'minor/cups/02-two.webp', 'Mối quan hệ đối tác hài hòa. Sự kết nối sâu sắc giữa hai tâm hồn, có thể là tình yêu hoặc tình bạn chân thành.', 'Mất cân bằng trong mối quan hệ. Sự chia rẽ hoặc thiếu giao tiếp giữa hai người.', 'Partnership, mutual attraction, unity, balanced relationship.', 'Imbalance, breakup, lack of harmony, miscommunication.', '["đối tác","kết nối","hài hòa","tình yêu","hợp nhất"]', '["partnership","connection","harmony","love","unity"]'),
(24, 'Three of Cups', 'Ba Cốc', 'minor', 'cups', 3, 'minor/cups/03-three.webp', 'Niềm vui chia sẻ cùng bạn bè. Đây là thời điểm ăn mừng, giao lưu và tận hưởng tình bạn.', 'Cô lập xã hội hoặc xung đột nhóm. Đàn đúm quá mức có thể ảnh hưởng đến công việc.', 'Celebration, friendship, creativity, community.', 'Overindulgence, gossip, isolation, cliques.', '["ăn mừng","tình bạn","cộng đồng","vui vẻ","sáng tạo"]', '["celebration","friendship","community","joy","creativity"]'),
(25, 'Four of Cups', 'Bốn Cốc', 'minor', 'cups', 4, 'minor/cups/04-four.webp', 'Suy ngẫm và đánh giá lại. Bạn có thể đang bỏ lỡ cơ hội vì quá tập trung vào sự bất mãn hiện tại.', 'Sẵn sàng hành động trở lại. Bạn đang thoát khỏi trạng thái thờ ơ và mở mắt trước cơ hội mới.', 'Contemplation, apathy, reevaluation, missed opportunities.', 'New awareness, acceptance, moving forward, motivation.', '["suy ngẫm","thờ ơ","cơ hội","đánh giá lại","tỉnh thức"]', '["contemplation","apathy","opportunity","reevaluation","awareness"]'),
(26, 'Five of Cups', 'Năm Cốc', 'minor', 'cups', 5, 'minor/cups/05-five.webp', 'Nỗi buồn và sự mất mát. Bạn đang tập trung vào những gì đã mất mà quên rằng vẫn còn nhiều điều đáng trân trọng.', 'Chấp nhận và tiến bước. Bạn bắt đầu nhìn thấy ánh sáng sau giai đoạn đau thương.', 'Loss, regret, grief, disappointment, focusing on negatives.', 'Acceptance, moving on, finding peace, forgiveness.', '["mất mát","hối tiếc","nỗi buồn","chấp nhận","tiến bước"]', '["loss","regret","grief","acceptance","moving on"]'),
(27, 'Six of Cups', 'Sáu Cốc', 'minor', 'cups', 6, 'minor/cups/06-six.webp', 'Ký ức tuổi thơ và sự hoài niệm. Niềm vui giản đơn, lòng tốt vô điều kiện và sự ngây thơ đang trở lại.', 'Sống quá nhiều trong quá khứ. Bạn cần buông bỏ hoài niệm và đối mặt với hiện tại.', 'Nostalgia, childhood memories, innocence, reunion, kindness.', 'Living in the past, unrealistic expectations, stuck.', '["hoài niệm","tuổi thơ","ngây thơ","lòng tốt","tái ngộ"]', '["nostalgia","childhood","innocence","kindness","reunion"]'),
(28, 'Seven of Cups', 'Bảy Cốc', 'minor', 'cups', 7, 'minor/cups/07-seven.webp', 'Nhiều lựa chọn và ảo tưởng. Bạn đang đứng trước nhiều cơ hội nhưng cần phân biệt giữa mơ mộng và thực tế.', 'Sự rõ ràng đang trở lại. Bạn bắt đầu nhận ra đâu là ưu tiên thực sự và sẵn sàng hành động.', 'Fantasy, illusion, wishful thinking, choices, imagination.', 'Clarity, alignment, making a choice, reality check.', '["ảo tưởng","lựa chọn","mơ mộng","tưởng tượng","cơ hội"]', '["fantasy","choices","illusion","imagination","opportunity"]'),
(29, 'Eight of Cups', 'Tám Cốc', 'minor', 'cups', 8, 'minor/cups/08-eight.webp', 'Rời bỏ điều không còn phù hợp. Dù đau lòng, bạn biết mình cần bước đi để tìm điều có ý nghĩa hơn.', 'Sợ thay đổi hoặc bám víu vào điều đã hết giá trị. Bạn đang trì hoãn quyết định cần thiết.', 'Walking away, disillusionment, seeking deeper meaning.', 'Fear of change, avoidance, clinging, stagnation.', '["rời bỏ","tìm kiếm","bước đi","ý nghĩa","can đảm"]', '["walking away","seeking","departure","meaning","courage"]'),
(30, 'Nine of Cups', 'Chín Cốc', 'minor', 'cups', 9, 'minor/cups/09-nine.webp', 'Ước nguyện thành hiện thực. Sự mãn nguyện và hài lòng sâu sắc với cuộc sống. Đây là lá bài của niềm hạnh phúc.', 'Sự không hài lòng dù có mọi thứ. Bạn có thể đang tìm kiếm hạnh phúc ở sai nơi.', 'Wishes fulfilled, contentment, satisfaction, luxury, pleasure.', 'Dissatisfaction, materialism, greed, unfulfilled wishes.', '["mãn nguyện","hạnh phúc","ước nguyện","thỏa mãn","sung túc"]', '["fulfillment","happiness","wishes","satisfaction","luxury"]'),
(31, 'Ten of Cups', 'Mười Cốc', 'minor', 'cups', 10, 'minor/cups/10-ten.webp', 'Hạnh phúc gia đình viên mãn. Sự hòa hợp trong mối quan hệ và niềm vui được chia sẻ với những người thân yêu.', 'Xung đột gia đình hoặc kỳ vọng quá cao về hạnh phúc hoàn hảo. Cần thực tế hơn.', 'Harmony, marriage, family bliss, alignment, divine love.', 'Broken family, domestic conflict, unrealistic expectations.', '["gia đình","hạnh phúc","hòa hợp","viên mãn","tình yêu"]', '["family","happiness","harmony","fulfillment","love"]'),
(32, 'Page of Cups', 'Chàng Hầu Cốc', 'minor', 'cups', 11, 'minor/cups/11-page.webp', 'Tin vui về tình cảm. Sự sáng tạo trẻ trung và trực giác nhạy bén đang mở ra cơ hội mới.', 'Sự ngây thơ bị lợi dụng hoặc cảm xúc không chín chắn. Cần trưởng thành hơn trong tình cảm.', 'Creative beginnings, intuitive messages, curiosity.', 'Emotional immaturity, insecurity, creative block.', '["tin vui","sáng tạo","trực giác","trẻ trung","cơ hội"]', '["good news","creativity","intuition","youthful","opportunity"]'),
(33, 'Knight of Cups', 'Hiệp Sĩ Cốc', 'minor', 'cups', 12, 'minor/cups/12-knight.webp', 'Người mang đến tình yêu lãng mạn. Hành động theo trái tim với sự duyên dáng và lòng tận tụy.', 'Ảo tưởng và lời hứa không thực. Ai đó có thể không trung thực về ý định của họ.', 'Romance, charm, imagination, beauty, following the heart.', 'Unrealistic expectations, jealousy, moodiness, deception.', '["lãng mạn","duyên dáng","tận tụy","tình yêu","theo đuổi"]', '["romance","charm","devotion","love","pursuit"]'),
(34, 'Queen of Cups', 'Nữ Hoàng Cốc', 'minor', 'cups', 13, 'minor/cups/13-queen.webp', 'Trực giác sâu sắc và lòng trắc ẩn vô bờ. Bạn đang kết nối với cảm xúc một cách lành mạnh và nuôi dưỡng người khác.', 'Cảm xúc áp đảo hoặc phụ thuộc quá mức vào người khác. Cần đặt ranh giới tình cảm.', 'Compassion, calm, comfort, emotional security, intuition.', 'Emotional insecurity, co-dependency, inner turmoil.', '["trắc ẩn","trực giác","nuôi dưỡng","cảm xúc","bình an"]', '["compassion","intuition","nurturing","emotion","peace"]'),
(35, 'King of Cups', 'Vua Cốc', 'minor', 'cups', 14, 'minor/cups/14-king.webp', 'Làm chủ cảm xúc với sự trưởng thành. Lãnh đạo bằng lòng nhân ái trong khi vẫn giữ sự tỉnh táo.', 'Cảm xúc bị kìm nén hoặc thao túng tình cảm. Có thể mất kiểm soát bản thân.', 'Emotional balance, diplomacy, compassionate leader.', 'Emotional manipulation, moodiness, volatility.', '["trưởng thành","cân bằng","lãnh đạo","nhân ái","tỉnh táo"]', '["maturity","balance","leadership","compassion","composure"]');

-- ═══════════════════════════════════════════
-- MINOR ARCANA: WANDS (id 36-49)
-- ═══════════════════════════════════════════

INSERT OR REPLACE INTO cards (id, name_en, name_vi, arcana, suit, number, image_key, meaning_upright_vi, meaning_reversed_vi, meaning_upright_en, meaning_reversed_en, keywords_vi, keywords_en) VALUES
(36, 'Ace of Wands', 'Át Gậy', 'minor', 'wands', 1, 'minor/wands/01-ace.webp', 'Nguồn cảm hứng và năng lượng mới bùng nổ. Cơ hội sáng tạo hoặc dự án mới đang đến.', 'Thiếu động lực hoặc ý tưởng bị trì hoãn. Năng lượng sáng tạo bị tắc nghẽn.', 'Inspiration, new opportunities, growth, potential.', 'Delays, lack of motivation, creative block, hesitation.', '["cảm hứng","năng lượng","cơ hội mới","sáng tạo","tiềm năng"]', '["inspiration","energy","new opportunity","creativity","potential"]'),
(37, 'Two of Wands', 'Hai Gậy', 'minor', 'wands', 2, 'minor/wands/02-two.webp', 'Lập kế hoạch cho tương lai. Bạn đang đứng ở ngã rẽ và cần quyết định hướng đi tiếp theo.', 'Sợ bước ra khỏi vùng an toàn. Thiếu kế hoạch dài hạn hoặc tầm nhìn hạn hẹp.', 'Future planning, progress, decisions, discovery.', 'Fear of unknown, lack of planning, playing it safe.', '["kế hoạch","tương lai","quyết định","tầm nhìn","khám phá"]', '["planning","future","decisions","vision","discovery"]'),
(38, 'Three of Wands', 'Ba Gậy', 'minor', 'wands', 3, 'minor/wands/03-three.webp', 'Mở rộng tầm nhìn và chờ đợi kết quả. Những nỗ lực trước đó đang bắt đầu mang lại thành quả.', 'Thất vọng vì kết quả chậm. Cần kiên nhẫn hơn hoặc điều chỉnh kế hoạch.', 'Expansion, foresight, overseas opportunities, progress.', 'Delays in plans, frustration, obstacles to growth.', '["mở rộng","tầm nhìn","tiến bộ","kết quả","kiên nhẫn"]', '["expansion","foresight","progress","results","patience"]'),
(39, 'Four of Wands', 'Bốn Gậy', 'minor', 'wands', 4, 'minor/wands/04-four.webp', 'Ăn mừng thành tựu và sự ổn định. Một cột mốc quan trọng đã đạt được. Niềm vui trong gia đình.', 'Mất ổn định trong gia đình hoặc dự án chưa hoàn thành. Thiếu nền tảng vững chắc.', 'Celebration, harmony, homecoming, community, milestones.', 'Instability, conflict at home, lack of support.', '["ăn mừng","ổn định","gia đình","cột mốc","hòa hợp"]', '["celebration","stability","family","milestone","harmony"]'),
(40, 'Five of Wands', 'Năm Gậy', 'minor', 'wands', 5, 'minor/wands/05-five.webp', 'Cạnh tranh và xung đột lành mạnh. Sự đa dạng ý kiến có thể tạo ra giải pháp tốt hơn nếu được quản lý đúng.', 'Tránh xung đột hoặc tìm được sự đồng thuận. Giai đoạn tranh cãi đang kết thúc.', 'Conflict, competition, tension, diversity of opinions.', 'Avoiding conflict, resolution, compromise, harmony.', '["cạnh tranh","xung đột","đa dạng","thử thách","tranh luận"]', '["competition","conflict","diversity","challenge","debate"]'),
(41, 'Six of Wands', 'Sáu Gậy', 'minor', 'wands', 6, 'minor/wands/06-six.webp', 'Chiến thắng và sự công nhận. Nỗ lực của bạn được ghi nhận và bạn đang nhận được sự tán dương xứng đáng.', 'Thiếu tự tin hoặc thất bại công khai. Sự kiêu ngạo có thể dẫn đến sụp đổ.', 'Victory, success, public recognition, progress.', 'Fall from grace, egotism, lack of recognition.', '["chiến thắng","công nhận","thành công","tự hào","danh tiếng"]', '["victory","recognition","success","pride","fame"]'),
(42, 'Seven of Wands', 'Bảy Gậy', 'minor', 'wands', 7, 'minor/wands/07-seven.webp', 'Bảo vệ vị trí của bạn. Dù bị thách thức, bạn có đủ sức mạnh để đứng vững và bảo vệ niềm tin.', 'Quá tải hoặc bỏ cuộc trước áp lực. Bạn có thể đang chiến đấu cho điều không đáng.', 'Challenge, perseverance, defending beliefs, standing ground.', 'Giving up, overwhelmed, yielding, exhaustion.', '["bảo vệ","kiên cường","thách thức","đứng vững","niềm tin"]', '["defense","perseverance","challenge","standing ground","belief"]'),
(43, 'Eight of Wands', 'Tám Gậy', 'minor', 'wands', 8, 'minor/wands/08-eight.webp', 'Mọi thứ đang chuyển động nhanh chóng. Tin tức, du lịch hoặc tiến triển bất ngờ đang đến.', 'Sự trì hoãn và chậm trễ đáng thất vọng. Kế hoạch bị gián đoạn hoặc thông tin bị trì hoãn.', 'Speed, action, air travel, swift change, movement.', 'Delays, frustration, waiting, slow progress.', '["tốc độ","chuyển động","tin tức","du lịch","tiến triển"]', '["speed","movement","news","travel","progress"]'),
(44, 'Nine of Wands', 'Chín Gậy', 'minor', 'wands', 9, 'minor/wands/09-nine.webp', 'Kiên trì dù mệt mỏi. Bạn đã trải qua nhiều thử thách nhưng đừng bỏ cuộc — đích đến đã gần.', 'Kiệt sức hoặc hoang tưởng. Bạn cần nghỉ ngơi trước khi có thể tiếp tục chiến đấu.', 'Resilience, courage, persistence, test of faith, near finish.', 'Exhaustion, paranoia, defensiveness, giving up.', '["kiên trì","can đảm","mệt mỏi","gần đích","thử thách"]', '["resilience","courage","fatigue","near finish","challenge"]'),
(45, 'Ten of Wands', 'Mười Gậy', 'minor', 'wands', 10, 'minor/wands/10-ten.webp', 'Gánh nặng trách nhiệm quá lớn. Bạn đang ôm đồm quá nhiều và cần chia sẻ hoặc buông bỏ bớt.', 'Học cách ủy quyền và giảm tải. Bạn đang bắt đầu nhận ra không cần phải làm mọi thứ một mình.', 'Burden, responsibility, hard work, stress, obligation.', 'Delegation, release, lightening the load.', '["gánh nặng","trách nhiệm","quá tải","chia sẻ","ủy quyền"]', '["burden","responsibility","overload","sharing","delegation"]'),
(46, 'Page of Wands', 'Chàng Hầu Gậy', 'minor', 'wands', 11, 'minor/wands/11-page.webp', 'Khám phá với sự nhiệt huyết trẻ trung. Ý tưởng mới đang nảy sinh và bạn sẵn sàng thử thách bản thân.', 'Thiếu phương hướng hoặc ý tưởng không khả thi. Nhiệt huyết có nhưng thiếu kế hoạch.', 'Enthusiasm, exploration, discovery, free spirit.', 'Lack of direction, procrastination, hasty decisions.', '["nhiệt huyết","khám phá","ý tưởng","trẻ trung","phiêu lưu"]', '["enthusiasm","exploration","ideas","youthful","adventure"]'),
(47, 'Knight of Wands', 'Hiệp Sĩ Gậy', 'minor', 'wands', 12, 'minor/wands/12-knight.webp', 'Hành động nhanh và đam mê cháy bỏng. Bạn đang lao về phía trước với năng lượng không thể ngăn cản.', 'Hấp tấp và thiếu suy nghĩ. Năng lượng bị phân tán hoặc dự án bị bỏ dở giữa chừng.', 'Action, adventure, fearlessness, passion, energy.', 'Haste, scattered energy, delays, frustration.', '["hành động","đam mê","dũng cảm","năng lượng","phiêu lưu"]', '["action","passion","fearlessness","energy","adventure"]'),
(48, 'Queen of Wands', 'Nữ Hoàng Gậy', 'minor', 'wands', 13, 'minor/wands/13-queen.webp', 'Sự tự tin và sức hút cá nhân mạnh mẽ. Bạn truyền cảm hứng cho người khác bằng sự ấm áp và quyết đoán.', 'Sự ghen tị hoặc mất tự tin. Bạn có thể đang so sánh mình với người khác hoặc thiếu động lực.', 'Courage, confidence, determination, social butterfly.', 'Jealousy, selfishness, insecurity, demanding.', '["tự tin","sức hút","quyết đoán","truyền cảm hứng","ấm áp"]', '["confidence","charisma","determination","inspiring","warmth"]'),
(49, 'King of Wands', 'Vua Gậy', 'minor', 'wands', 14, 'minor/wands/14-king.webp', 'Lãnh đạo với tầm nhìn xa và sự táo bạo. Bạn có khả năng biến ý tưởng lớn thành hiện thực.', 'Độc đoán hoặc kỳ vọng quá cao. Phong cách lãnh đạo cần linh hoạt hơn.', 'Leadership, vision, entrepreneur, honour, bold action.', 'Impulsiveness, haste, ruthless, high expectations.', '["lãnh đạo","tầm nhìn","táo bạo","doanh nhân","danh dự"]', '["leadership","vision","boldness","entrepreneur","honour"]');

-- ═══════════════════════════════════════════
-- MINOR ARCANA: SWORDS (id 50-63)
-- ═══════════════════════════════════════════

INSERT OR REPLACE INTO cards (id, name_en, name_vi, arcana, suit, number, image_key, meaning_upright_vi, meaning_reversed_vi, meaning_upright_en, meaning_reversed_en, keywords_vi, keywords_en) VALUES
(50, 'Ace of Swords', 'Át Kiếm', 'minor', 'swords', 1, 'minor/swords/01-ace.webp', 'Sự rõ ràng trong tư duy và bước đột phá. Sự thật được phơi bày và bạn có sức mạnh trí tuệ để vượt qua mọi trở ngại.', 'Suy nghĩ hỗn loạn hoặc sử dụng trí tuệ sai mục đích. Cần sáng suốt hơn trước khi hành động.', 'Clarity, breakthrough, new idea, truth, mental force.', 'Confusion, chaos, lack of clarity, brutality of truth.', '["rõ ràng","đột phá","sự thật","trí tuệ","ý tưởng"]', '["clarity","breakthrough","truth","intellect","idea"]'),
(51, 'Two of Swords', 'Hai Kiếm', 'minor', 'swords', 2, 'minor/swords/02-two.webp', 'Bế tắc và không thể quyết định. Bạn đang cố tình lảng tránh sự thật hoặc chưa đủ thông tin để chọn.', 'Quyết định được đưa ra. Bạn đang mở mắt trước sự thật dù nó khó chịu.', 'Indecision, stalemate, blocked emotions, avoidance.', 'Decision made, seeing the truth, overwhelm releasing.', '["bế tắc","do dự","lảng tránh","quyết định","cân nhắc"]', '["indecision","stalemate","avoidance","decision","weighing"]'),
(52, 'Three of Swords', 'Ba Kiếm', 'minor', 'swords', 3, 'minor/swords/03-three.webp', 'Đau lòng và sự phản bội. Nỗi đau cảm xúc đang xuyên thấu, nhưng đây cũng là bước đầu chữa lành.', 'Tha thứ và vượt qua nỗi đau. Bạn đang bắt đầu hồi phục và chấp nhận quá khứ.', 'Heartbreak, emotional pain, sorrow, grief, betrayal.', 'Recovery, forgiveness, moving on, releasing pain.', '["đau lòng","phản bội","nỗi buồn","chữa lành","tha thứ"]', '["heartbreak","betrayal","sorrow","healing","forgiveness"]'),
(53, 'Four of Swords', 'Bốn Kiếm', 'minor', 'swords', 4, 'minor/swords/04-four.webp', 'Nghỉ ngơi và phục hồi. Bạn cần thời gian yên tĩnh để nạp lại năng lượng trước khi tiếp tục.', 'Bồn chồn không yên hoặc bị ép phải hoạt động khi chưa sẵn sàng. Cần kiên nhẫn hơn.', 'Rest, recovery, contemplation, relaxation, rejuvenation.', 'Restlessness, burnout, lack of rest, stagnation.', '["nghỉ ngơi","phục hồi","suy ngẫm","yên tĩnh","nạp năng lượng"]', '["rest","recovery","contemplation","quiet","recharge"]'),
(54, 'Five of Swords', 'Năm Kiếm', 'minor', 'swords', 5, 'minor/swords/05-five.webp', 'Xung đột và chiến thắng đắng cay. Bạn có thể thắng cuộc tranh luận nhưng mất đi mối quan hệ.', 'Hòa giải và chấp nhận thua cuộc. Bạn nhận ra rằng hòa bình quý hơn chiến thắng.', 'Conflict, disagreements, competition, defeat, winning at all costs.', 'Reconciliation, forgiveness, moving on, compromise.', '["xung đột","chiến thắng","mất mát","tự ái","tranh cãi"]', '["conflict","victory","loss","ego","argument"]'),
(55, 'Six of Swords', 'Sáu Kiếm', 'minor', 'swords', 6, 'minor/swords/06-six.webp', 'Chuyển tiếp và rời khỏi khó khăn. Dù hành trình còn buồn, bạn đang hướng tới nơi tốt đẹp hơn.', 'Mắc kẹt trong tình huống khó khăn. Bạn chưa sẵn sàng hoặc không thể rời đi.', 'Transition, change, rite of passage, releasing baggage.', 'Resistance to change, unfinished business, stuckness.', '["chuyển tiếp","rời đi","hành trình","chữa lành","hy vọng"]', '["transition","departure","journey","healing","hope"]'),
(56, 'Seven of Swords', 'Bảy Kiếm', 'minor', 'swords', 7, 'minor/swords/07-seven.webp', 'Chiến thuật và sự khôn ngoan. Đôi khi cần dùng trí thay vì lực. Tuy nhiên, hãy cẩn thận với sự lừa dối.', 'Bị phát hiện hoặc lương tâm cắn rứt. Sự không trung thực đang quay lại ám ảnh.', 'Deception, strategy, resourcefulness, sneakiness.', 'Coming clean, rethinking approach, conscience.', '["chiến thuật","lừa dối","khôn ngoan","bí mật","cẩn trọng"]', '["strategy","deception","resourcefulness","secrecy","caution"]'),
(57, 'Eight of Swords', 'Tám Kiếm', 'minor', 'swords', 8, 'minor/swords/08-eight.webp', 'Cảm giác bị giam cầm bởi suy nghĩ tiêu cực. Rào cản chủ yếu đến từ tâm trí bạn, không phải hoàn cảnh.', 'Giải phóng bản thân khỏi giới hạn tự áp đặt. Bạn đang thấy rõ con đường thoát ra.', 'Imprisonment, restriction, victim mentality, self-limiting beliefs.', 'Self-acceptance, new perspective, freedom, release.', '["giam cầm","giới hạn","nỗi sợ","tự do","giải phóng"]', '["imprisonment","limitation","fear","freedom","release"]'),
(58, 'Nine of Swords', 'Chín Kiếm', 'minor', 'swords', 9, 'minor/swords/09-nine.webp', 'Lo âu và ác mộng. Suy nghĩ tiêu cực đang tra tấn bạn vào ban đêm. Nỗi sợ có thể lớn hơn thực tế.', 'Hy vọng và sự nhẹ nhõm. Bạn đang tìm cách đối mặt với nỗi lo và nhận ra chúng không đáng sợ như tưởng.', 'Anxiety, worry, fear, depression, nightmares.', 'Hope, reaching out, recovery, overcoming fear.', '["lo âu","ác mộng","sợ hãi","suy nghĩ tiêu cực","mất ngủ"]', '["anxiety","nightmares","fear","negative thoughts","insomnia"]'),
(59, 'Ten of Swords', 'Mười Kiếm', 'minor', 'swords', 10, 'minor/swords/10-ten.webp', 'Kết thúc đau đớn nhưng dứt khoát. Đây là điểm thấp nhất — mọi thứ chỉ có thể tốt hơn từ đây.', 'Phục hồi và tái sinh. Bạn đang đứng dậy sau thất bại và bắt đầu lại mạnh mẽ hơn.', 'Painful endings, deep wounds, betrayal, loss, rock bottom.', 'Recovery, regeneration, resisting an inevitable end.', '["kết thúc","đau đớn","tái sinh","vực dậy","điểm thấp"]', '["ending","pain","rebirth","rising","rock bottom"]'),
(60, 'Page of Swords', 'Chàng Hầu Kiếm', 'minor', 'swords', 11, 'minor/swords/11-page.webp', 'Tò mò trí tuệ và khát khao hiểu biết. Bạn đang nghiên cứu, đặt câu hỏi và tìm kiếm sự thật.', 'Tin đồn hoặc sử dụng thông tin sai cách. Cần kiểm chứng trước khi hành động.', 'Curiosity, restlessness, mental energy, vigilance.', 'Deception, manipulation, all talk and no action.', '["tò mò","trí tuệ","nghiên cứu","cảnh giác","thông tin"]', '["curiosity","intellect","research","vigilance","information"]'),
(61, 'Knight of Swords', 'Hiệp Sĩ Kiếm', 'minor', 'swords', 12, 'minor/swords/12-knight.webp', 'Hành động nhanh chóng và quyết đoán. Bạn đang lao thẳng vào mục tiêu với sự tập trung cao độ.', 'Hấp tấp và thiếu suy nghĩ hậu quả. Tốc độ không phải lúc nào cũng tốt.', 'Ambition, action, drive, determination, fast thinking.', 'Impulsiveness, no direction, unfocused energy.', '["quyết đoán","tốc độ","tập trung","hành động","tham vọng"]', '["decisiveness","speed","focus","action","ambition"]'),
(62, 'Queen of Swords', 'Nữ Hoàng Kiếm', 'minor', 'swords', 13, 'minor/swords/13-queen.webp', 'Trí tuệ sắc bén và sự độc lập. Bạn nhìn thấu mọi thứ và giao tiếp với sự rõ ràng không khoan nhượng.', 'Lạnh lùng hoặc quá phê phán. Cần cân bằng giữa lý trí và cảm xúc.', 'Independent, clear boundaries, direct communication.', 'Cold-hearted, overly critical, bitter, cruel.', '["trí tuệ","độc lập","sắc bén","rõ ràng","ranh giới"]', '["intellect","independence","sharpness","clarity","boundaries"]'),
(63, 'King of Swords', 'Vua Kiếm', 'minor', 'swords', 14, 'minor/swords/14-king.webp', 'Quyền lực trí tuệ và phán xét công bằng. Bạn đưa ra quyết định dựa trên logic và đạo đức.', 'Lạm dụng quyền lực hoặc thao túng bằng trí tuệ. Cần sử dụng sức mạnh một cách có trách nhiệm.', 'Intellectual power, authority, truth, clear thinking.', 'Manipulation, tyranny, abuse of power, cold.', '["quyền lực","công bằng","logic","đạo đức","phán xét"]', '["power","fairness","logic","ethics","judgement"]');

-- ═══════════════════════════════════════════
-- MINOR ARCANA: PENTACLES (id 64-77)
-- ═══════════════════════════════════════════

INSERT OR REPLACE INTO cards (id, name_en, name_vi, arcana, suit, number, image_key, meaning_upright_vi, meaning_reversed_vi, meaning_upright_en, meaning_reversed_en, keywords_vi, keywords_en) VALUES
(64, 'Ace of Pentacles', 'Át Đồng Tiền', 'minor', 'pentacles', 1, 'minor/pentacles/01-ace.webp', 'Cơ hội tài chính mới hoặc khởi đầu sự nghiệp. Nền tảng vật chất đang được xây dựng vững chắc.', 'Mất cơ hội tài chính hoặc kế hoạch không thực tế. Cần thực tế hơn về tiền bạc.', 'New financial opportunity, prosperity, abundance, security.', 'Lost opportunity, lack of planning, financial instability.', '["cơ hội","tài chính","khởi đầu","thịnh vượng","nền tảng"]', '["opportunity","finance","beginning","prosperity","foundation"]'),
(65, 'Two of Pentacles', 'Hai Đồng Tiền', 'minor', 'pentacles', 2, 'minor/pentacles/02-two.webp', 'Cân bằng nhiều trách nhiệm. Bạn đang juggle giữa công việc, tiền bạc và cuộc sống cá nhân.', 'Mất cân bằng và quá tải. Bạn cần ưu tiên và bỏ bớt một số việc.', 'Balance, adaptability, time management, prioritization.', 'Overwhelm, disorganization, financial mess.', '["cân bằng","linh hoạt","quản lý","ưu tiên","thích nghi"]', '["balance","adaptability","management","priority","adapting"]'),
(66, 'Three of Pentacles', 'Ba Đồng Tiền', 'minor', 'pentacles', 3, 'minor/pentacles/03-three.webp', 'Làm việc nhóm và kỹ năng chuyên môn. Sự hợp tác mang lại kết quả vượt trội so với làm một mình.', 'Thiếu phối hợp hoặc không được công nhận. Cần giao tiếp tốt hơn trong nhóm.', 'Teamwork, collaboration, learning, implementation.', 'Disharmony, misalignment, lack of teamwork.', '["hợp tác","kỹ năng","nhóm","học hỏi","chuyên môn"]', '["teamwork","skill","collaboration","learning","expertise"]'),
(67, 'Four of Pentacles', 'Bốn Đồng Tiền', 'minor', 'pentacles', 4, 'minor/pentacles/04-four.webp', 'An toàn tài chính nhưng có thể quá bảo thủ. Bạn đang nắm chặt tiền bạc hoặc quyền kiểm soát.', 'Học cách cho đi và chia sẻ. Sự hào phóng sẽ mang lại nhiều hơn sự keo kiệt.', 'Security, conservation, frugality, control, stability.', 'Generosity, releasing control, spending, openness.', '["an toàn","tiết kiệm","kiểm soát","bảo thủ","ổn định"]', '["security","saving","control","conservative","stability"]'),
(68, 'Five of Pentacles', 'Năm Đồng Tiền', 'minor', 'pentacles', 5, 'minor/pentacles/05-five.webp', 'Khó khăn tài chính và cảm giác bị bỏ rơi. Nhưng sự giúp đỡ luôn ở gần nếu bạn chịu nhìn quanh.', 'Phục hồi tài chính và tìm lại sự hỗ trợ. Giai đoạn khó khăn nhất đang qua đi.', 'Financial loss, poverty, isolation, worry, hardship.', 'Recovery, charity, improvement, turning a corner.', '["khó khăn","tài chính","cô đơn","hỗ trợ","phục hồi"]', '["hardship","financial","isolation","support","recovery"]'),
(69, 'Six of Pentacles', 'Sáu Đồng Tiền', 'minor', 'pentacles', 6, 'minor/pentacles/06-six.webp', 'Sự cho đi và nhận lại công bằng. Bạn đang ở vị trí có thể giúp đỡ người khác hoặc nhận sự hỗ trợ.', 'Sự thiên vị hoặc cho đi có điều kiện. Mối quan hệ quyền lực không cân bằng.', 'Generosity, charity, giving, prosperity, sharing.', 'Selfishness, debt, one-sided charity, strings attached.', '["hào phóng","chia sẻ","công bằng","giúp đỡ","thịnh vượng"]', '["generosity","sharing","fairness","helping","prosperity"]'),
(70, 'Seven of Pentacles', 'Bảy Đồng Tiền', 'minor', 'pentacles', 7, 'minor/pentacles/07-seven.webp', 'Kiên nhẫn chờ đợi kết quả. Bạn đã gieo hạt và cần thời gian để thu hoạch. Đánh giá lại tiến độ.', 'Thiếu kiên nhẫn hoặc đầu tư sai chỗ. Cần xem xét lại chiến lược dài hạn.', 'Long-term view, patience, investment, perseverance.', 'Impatience, lack of reward, poor investments.', '["kiên nhẫn","đầu tư","chờ đợi","thu hoạch","đánh giá"]', '["patience","investment","waiting","harvest","evaluation"]'),
(71, 'Eight of Pentacles', 'Tám Đồng Tiền', 'minor', 'pentacles', 8, 'minor/pentacles/08-eight.webp', 'Rèn luyện kỹ năng và sự cống hiến. Bạn đang đầu tư thời gian vào việc hoàn thiện bản thân và công việc.', 'Thiếu tập trung hoặc làm việc mà không có đam mê. Công việc nhàm chán cần thay đổi.', 'Apprenticeship, skill development, diligence, craftsmanship.', 'Lack of focus, perfectionism, no motivation.', '["rèn luyện","kỹ năng","cống hiến","hoàn thiện","tập trung"]', '["apprenticeship","skill","dedication","perfection","focus"]'),
(72, 'Nine of Pentacles', 'Chín Đồng Tiền', 'minor', 'pentacles', 9, 'minor/pentacles/09-nine.webp', 'Thành công và độc lập tài chính. Bạn đã xây dựng cuộc sống sung túc nhờ nỗ lực cá nhân.', 'Phụ thuộc tài chính hoặc sống vượt khả năng. Cần tự lập hơn về tài chính.', 'Abundance, luxury, self-sufficiency, financial independence.', 'Financial dependence, overindulgence, living beyond means.', '["thành công","độc lập","sung túc","tự chủ","xa xỉ"]', '["success","independence","abundance","self-sufficiency","luxury"]'),
(73, 'Ten of Pentacles', 'Mười Đồng Tiền', 'minor', 'pentacles', 10, 'minor/pentacles/10-ten.webp', 'Di sản và sự thịnh vượng lâu dài. Gia đình giàu có, truyền thống vững mạnh và sự ổn định thế hệ.', 'Xung đột gia đình về tài sản hoặc mất mát di sản. Giá trị gia đình bị đe dọa.', 'Wealth, inheritance, family, establishment, legacy.', 'Financial failure, family disputes, loss of legacy.', '["di sản","gia đình","thịnh vượng","truyền thống","ổn định"]', '["legacy","family","wealth","tradition","stability"]'),
(74, 'Page of Pentacles', 'Chàng Hầu Đồng Tiền', 'minor', 'pentacles', 11, 'minor/pentacles/11-page.webp', 'Học hỏi và cơ hội mới trong sự nghiệp. Sự chăm chỉ và thái độ tích cực sẽ mang lại kết quả.', 'Thiếu tiến bộ hoặc lười biếng. Cơ hội bị bỏ lỡ vì không hành động.', 'Ambition, desire to learn, new career opportunity.', 'Lack of progress, procrastination, missed opportunities.', '["học hỏi","cơ hội","chăm chỉ","sự nghiệp","tích cực"]', '["learning","opportunity","diligence","career","positive"]'),
(75, 'Knight of Pentacles', 'Hiệp Sĩ Đồng Tiền', 'minor', 'pentacles', 12, 'minor/pentacles/12-knight.webp', 'Kiên trì và đáng tin cậy. Bạn tiến bước chậm nhưng chắc chắn, với sự kỷ luật và trách nhiệm.', 'Bế tắc hoặc quá cầu toàn. Cần linh hoạt hơn và chấp nhận "đủ tốt".', 'Hard work, routine, conservatism, responsibility.', 'Boredom, stagnation, perfectionism, laziness.', '["kiên trì","đáng tin","kỷ luật","chắc chắn","trách nhiệm"]', '["persistence","reliable","discipline","steady","responsibility"]'),
(76, 'Queen of Pentacles', 'Nữ Hoàng Đồng Tiền', 'minor', 'pentacles', 13, 'minor/pentacles/13-queen.webp', 'Nuôi dưỡng và quản lý thực tế. Bạn tạo ra môi trường ấm áp và ổn định cho mọi người xung quanh.', 'Mất cân bằng giữa công việc và gia đình. Bạn có thể quá tập trung vào vật chất mà quên mặt tinh thần.', 'Nurturing, practical, providing, down-to-earth, security.', 'Work-home imbalance, neglecting self-care, smothering.', '["nuôi dưỡng","thực tế","ổn định","chăm sóc","quản lý"]', '["nurturing","practical","stability","care","management"]'),
(77, 'King of Pentacles', 'Vua Đồng Tiền', 'minor', 'pentacles', 14, 'minor/pentacles/14-king.webp', 'Thành công vật chất và sự giàu có bền vững. Bạn đã xây dựng đế chế từ sự kiên nhẫn và trí tuệ kinh doanh.', 'Tham lam hoặc quá chú trọng vật chất. Đừng để tiền bạc định nghĩa giá trị của bạn.', 'Wealth, business, leadership, security, discipline.', 'Greed, materialism, financial mismanagement.', '["giàu có","kinh doanh","lãnh đạo","bền vững","kỷ luật"]', '["wealth","business","leadership","sustainability","discipline"]');
