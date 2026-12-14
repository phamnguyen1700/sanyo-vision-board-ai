export type DemoGender = 'male' | 'female'

export const demoAnswerSets: Record<DemoGender, {
  vibe: { value: string; label: string }
  answers: { value: string; label: string }[]
  images: string[]
}> = {
  male: {
    vibe: { value: 'creative', label: 'Tự do sáng tạo' },
    answers: [
      { value: 'phone_upgrade', label: 'Lên đời điện thoại ngon nghẻ' },
      { value: 'single_happy', label: 'Vẫn độc thân vui tính' },
      { value: 'mountain_clouds', label: 'Lên núi săn mây' },
      { value: 'fitness_six_pack', label: 'Tập tành body 6 múi' },
    ],
    images: [2, 3, 4, 5].map(n => `/demo-results/2027-engine-v2/male/q${n}.png`),
  },
  female: {
    vibe: { value: 'peaceful', label: 'An tĩnh, tĩnh tâm' },
    answers: [
      { value: 'academic_a', label: 'Học tập nở hoa, điểm chác toàn A' },
      { value: 'wedding', label: 'Lên xe hoa lấy chồng' },
      { value: 'scuba_reef', label: 'Lặn biển ngắm san hô' },
      { value: 'language', label: 'Ngoại ngữ lên trình' },
    ],
    images: [2, 3, 4, 5].map(n => `/demo-results/2027-engine-v2/female/q${n}.png`),
  },
}

export function getDemoGender(gender: string): DemoGender {
  const normalized = gender.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return normalized === 'nu' || normalized === 'female' ? 'female' : 'male'
}

export function getDemoImage(gender: string, questionIndex: number) {
  const set = demoAnswerSets[getDemoGender(gender)]
  return questionIndex === 0
    ? `/demo-results/2027-engine-v2/${getDemoGender(gender)}/q1.png`
    : set.images[questionIndex - 1]
}
