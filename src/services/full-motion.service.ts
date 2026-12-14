import type { MotionQuestion } from '@/features/full-motion/types'

const choices = (items: Array<[string, string, string, string]>) =>
  items.map(([id, label, detail, emoji]) => ({ id, label, detail, emoji }))

export const fullMotionService = {
  getQuestions(): MotionQuestion[] {
    return [
      { id: 'career', number: '01', title: 'Sự nghiệp & học tập', subtitle: 'Năm 2027, bạn muốn tiến xa hơn ở đâu?', answers: choices([
        ['grow', 'Bứt phá sự nghiệp', 'Tự tin nhận những thử thách mới', '🚀'], ['learn', 'Học thêm điều mới', 'Mở rộng kỹ năng và góc nhìn', '📚'], ['balance', 'Tìm nhịp điệu riêng', 'Làm tốt và sống vui mỗi ngày', '☀️'],
      ]) },
      { id: 'relationships', number: '02', title: 'Kết nối & yêu thương', subtitle: 'Bạn muốn dành nhiều thời gian hơn cho ai?', answers: choices([
        ['friends', 'Bạn bè thân thiết', 'Thêm nhiều kỷ niệm cùng nhau', '🫶'], ['family', 'Gia đình', 'Những khoảnh khắc thật gần', '🏡'], ['self', 'Chính mình', 'Học cách lắng nghe bản thân', '💗'],
      ]) },
      { id: 'travel', number: '03', title: 'Đi đây đi đó', subtitle: 'Một chuyến đi khiến bạn háo hức là…', answers: choices([
        ['sea', 'Biển xanh nắng vàng', 'Nạp đầy vitamin sea', '🏝️'], ['city', 'Một thành phố mới', 'Đi bộ và khám phá thật lâu', '🌆'], ['nature', 'Về với thiên nhiên', 'Chậm lại giữa núi rừng', '🌿'],
      ]) },
      { id: 'learning', number: '04', title: 'Kỹ năng mới', subtitle: 'Điều gì bạn muốn giỏi hơn trong năm tới?', answers: choices([
        ['language', 'Ngoại ngữ', 'Tự tin mở thêm cánh cửa', '🌏'], ['creative', 'Sáng tạo', 'Biến ý tưởng thành điều thật', '🎨'], ['healthy', 'Chăm sóc bản thân', 'Khỏe hơn cả thể chất lẫn tinh thần', '🧘'],
      ]) },
      { id: 'moment', number: '05', title: 'Khoảnh khắc của bạn', subtitle: 'Một điều nhỏ bạn muốn làm thường xuyên hơn?', answers: choices([
        ['outside', 'Ra ngoài nhiều hơn', 'Đón chút nắng mỗi ngày', '🌤️'], ['create', 'Làm điều mình thích', 'Cho sở thích thêm thời gian', '✨'], ['rest', 'Nghỉ ngơi không áy náy', 'Nạp năng lượng theo cách riêng', '🛋️'],
      ]) },
    ]
  },
}
