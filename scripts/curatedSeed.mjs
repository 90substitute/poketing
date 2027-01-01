/**
 * Poketing Curated Pokemon Seed (300 species = 15 physique cells × 20 species)
 * Each species carries intuitive semantic visual tags matching its actual appearance:
 *
 * homeHeight: 0 (아담), 1 (표준), 2 (장신)
 * homeSilhouette:
 *   0: 슬림·여리 | 1: 표준·밸런스 | 2: 슬림탄탄·민첩 | 3: 떡대·단단·머슬 | 4: 포근·볼륨·듬직
 * subCluster: 'cute' | 'chic' | 'sharp' | 'warm'
 * faceShape: 'round' | 'oval' | 'vline' | 'angular' | 'long'
 * eyeType:   'puppy' | 'cat' | 'sharp' | 'gentle'
 * mouthVibe: 'cute'  | 'neutral' | 'wide'
 */

export const CURATED_SEED = [
  // =========================================================================
  // CELL h0_s0 : 아담 × 슬림·여리 (20)
  // =========================================================================
  { slug: 'pichu', homeHeight: 0, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '작은 미소 하나로 주변 공기를 밝히는 스파크 귀요미' },
  { slug: 'cleffa', homeHeight: 0, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '별빛을 닮은 여리여리한 눈망울의 사랑둥이' },
  { slug: 'togepi', homeHeight: 0, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '함께 있으면 행운이 찾아오는 맑은 에너지의 소유자' },
  { slug: 'azurill', homeHeight: 0, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '통통 튀는 리듬감으로 미소를 부르는 순수 매력파' },
  { slug: 'cutiefly', homeHeight: 0, homeSilhouette: 0, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '상대의 기분 변화를 섬세하게 읽는 달콤한 감성파' },

  { slug: 'ralts', homeHeight: 0, homeSilhouette: 0, subCluster: 'chic', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'cute', tagline: '조용하지만 상대의 진심을 꿰뚫어 보는 신비로운 감수성' },
  { slug: 'kirlia', homeHeight: 0, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'puppy', mouthVibe: 'cute', tagline: '발레리나처럼 우아한 선과 맑은 아우라의 로맨티스트' },
  { slug: 'espurr', homeHeight: 0, homeSilhouette: 0, subCluster: 'chic', faceShape: 'round', eyeType: 'cat', mouthVibe: 'cute', tagline: '무표정 속에 엉뚱한 반전 매력을 숨긴 고양이 상' },
  { slug: 'hatenna', homeHeight: 0, homeSilhouette: 0, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '차분한 분위기 속에서 은근한 존재감을 뽐내는 감성파' },
  { slug: 'sprigatito', homeHeight: 0, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '도도한 듯 애교 많은 향기로운 고양이 매력의 정석' },

  { slug: 'mimikyu', homeHeight: 0, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'wide', tagline: '시크한 겉모습 뒤에 누구보다 깊은 애정을 품은 반전 매력' },
  { slug: 'sneasel', homeHeight: 0, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'wide', tagline: '날렵한 눈매와 장난기 어린 센스가 빛나는 도시형 쿨뷰티' },
  { slug: 'zorua', homeHeight: 0, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'wide', tagline: '알 수 없는 미소로 호기심을 자극하는 여우 같은 매력쟁이' },
  { slug: 'dreepy', homeHeight: 0, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '가볍고 몽환적인 분위기로 시선을 사로잡는 힙한 개성파' },
  { slug: 'fletchinder', homeHeight: 0, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '작지만 당찬 눈빛과 빠른 추진력을 지닌 열정형' },

  { slug: 'mew', homeHeight: 0, homeSilhouette: 0, subCluster: 'warm', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '호기심 가득한 눈빛으로 매일을 모험처럼 만드는 자유 영혼' },
  { slug: 'celebi', homeHeight: 0, homeSilhouette: 0, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '어느 계절에 만나도 싱그러운 힐링을 전하는 숲속 요정 상' },
  { slug: 'jirachi', homeHeight: 0, homeSilhouette: 0, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '소원을 들어줄 것 같은 다정하고 반짝이는 첫인상' },
  { slug: 'shaymin', homeHeight: 0, homeSilhouette: 0, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '고마움을 표현할 줄 아는 따뜻하고 싱그러운 꽃향기 매력' },
  { slug: 'victini', homeHeight: 0, homeSilhouette: 0, subCluster: 'warm', faceShape: 'vline', eyeType: 'puppy', mouthVibe: 'wide', tagline: '곁에 있는 사람에게 자신감을 불어넣는 긍정 에너지 메이커' },

  // =========================================================================
  // CELL h0_s1 : 아담 × 표준·밸런스 (20)
  // =========================================================================
  { slug: 'pikachu', homeHeight: 0, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '누구에게나 호감을 사는 명실상부 국민 첫인상 아이콘' },
  { slug: 'eevee', homeHeight: 0, homeSilhouette: 1, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '상대에 따라 다채로운 매력을 보여주는 만능 강아지 상' },
  { slug: 'vulpix', homeHeight: 0, homeSilhouette: 1, subCluster: 'cute', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '포근한 미소와 단정한 분위기가 조화로운 사랑스러운 여우 상' },
  { slug: 'skitty', homeHeight: 0, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '작은 것에도 반짝 반응하는 애교 만점 리액션 부자' },
  { slug: 'yamper', homeHeight: 0, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '칭찬 한마디에 꼬리가 흔들리는 해맑은 직진 멍뭉미' },

  { slug: 'fennekin', homeHeight: 0, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '깔끔한 스타일과 똑 부러지는 말투의 도도한 매력파' },
  { slug: 'glameow', homeHeight: 0, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '밀당의 고수처럼 세련된 시선 처리가 돋보이는 고양이 상' },
  { slug: 'litten', homeHeight: 0, homeSilhouette: 1, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '무심한 듯 챙겨주는 츤데레 매력이 일품인 시크 냥이' },
  { slug: 'nickit', homeHeight: 0, homeSilhouette: 1, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'wide', tagline: '영리한 눈빛과 센스 있는 유머로 마음을 훔치는 여우 상' },
  { slug: 'fomantis', homeHeight: 0, homeSilhouette: 1, subCluster: 'chic', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'cute', tagline: '산뜻하고 단아한 분위기 속에 당찬 고집이 있는 반전파' },

  { slug: 'riolu', homeHeight: 0, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '바른 눈빛과 단단한 진심이 느껴지는 직진형 카리스마' },
  { slug: 'poochyena', homeHeight: 0, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '처음엔 시크해 보여도 내 사람에겐 충직한 반전 댕댕이' },
  { slug: 'shinx', homeHeight: 0, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '별빛처럼 또렷한 눈매로 첫눈에 시선을 빼앗는 샤프 매력' },
  { slug: 'kubfu', homeHeight: 0, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '성실하게 자기 관리를 이어가는 듬직하고 또렷한 인상' },
  { slug: 'charcadet', homeHeight: 0, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '작은 체구에도 뜨거운 신념이 빛나는 기사도 매력' },

  { slug: 'cyndaquil', homeHeight: 0, homeSilhouette: 1, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'cute', tagline: '수줍은 미소 뒤에 따뜻한 열정을 숨긴 순둥 매력파' },
  { slug: 'oshawott', homeHeight: 0, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '엉뚱하고 유쾌한 장난기로 데이트를 즐겁게 만드는 분위기 메이커' },
  { slug: 'rowlet', homeHeight: 0, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '동글동글 차분한 인상으로 마음을 편안하게 녹이는 힐링파' },
  { slug: 'fuecoco', homeHeight: 0, homeSilhouette: 1, subCluster: 'warm', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'wide', tagline: '마이웨이 여유로움과 해맑은 웃음이 매력인 낙천주의자' },
  { slug: 'pawmi', homeHeight: 0, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '손만 잡아도 온기가 전해지는 포근하고 다정한 에너지' },

  // =========================================================================
  // CELL h0_s2 : 아담 × 슬림탄탄·민첩 (20)
  // =========================================================================
  { slug: 'torchic', homeHeight: 0, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '아담하지만 생동감 넘치는 발걸음의 발랄한 에너지' },
  { slug: 'froakie', homeHeight: 0, homeSilhouette: 2, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '가볍고 센스 있는 리액션으로 호감을 부르는 쿨귀요미' },
  { slug: 'scorbunny', homeHeight: 0, homeSilhouette: 2, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '지치지 않는 활력과 환한 웃음으로 주변을 깨우는 스포티 매력' },
  { slug: 'grookey', homeHeight: 0, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '리듬감 넘치는 장난기로 지루할 틈 없는 유쾌한 파트너' },
  { slug: 'emolga', homeHeight: 0, homeSilhouette: 2, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '통통 튀는 재치와 사랑스러운 눈웃음의 하늘다람쥐 매력' },

  { slug: 'treecko', homeHeight: 0, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '여유로운 눈빛과 흔들리지 않는 쿨함의 대표주자' },
  { slug: 'snivy', homeHeight: 0, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '도도한 턱선과 자신감 넘치는 태도가 매력적인 시크 아이콘' },
  { slug: 'purrloin', homeHeight: 0, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '우아한 몸짓과 장난스러운 눈웃음의 앙큼한 고양이 상' },
  { slug: 'salandit', homeHeight: 0, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'wide', tagline: '묘하게 끌리는 힙한 눈매와 도발적인 센스의 소유자' },
  { slug: 'quaxly', homeHeight: 0, homeSilhouette: 2, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '흐트러짐 없는 깔끔함과 자기 관리가 돋보이는 단정파' },

  { slug: 'charmander', homeHeight: 0, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '초롱초롱한 눈빛 속에 꺼지지 않는 열정을 품은 직진남녀' },
  { slug: 'chimchar', homeHeight: 0, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'wide', tagline: '민첩한 센스와 승부욕 넘치는 에너지가 빛나는 열정파' },
  { slug: 'pawniard', homeHeight: 0, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '칼같이 또렷한 이목구비와 절제된 카리스마의 정석' },
  { slug: 'rufflet', homeHeight: 0, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '당당한 눈빛으로 어떤 상황도 정면 돌파하는 패기 매력' },
  { slug: 'axew', homeHeight: 0, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'wide', tagline: '작지만 단단한 존재감과 성장 가능성이 돋보이는 원석 매력' },

  { slug: 'buizel', homeHeight: 0, homeSilhouette: 2, subCluster: 'warm', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '시원시원한 성격과 든든한 의리가 매력인 스포티 훈남훈녀' },
  { slug: 'pachirisu', homeHeight: 0, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '부지런하고 상큼한 에너지로 일상에 활력을 더하는 매력파' },
  { slug: 'dedenne', homeHeight: 0, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '동그란 볼과 다정한 공감력으로 금세 친해지는 인싸 기질' },
  { slug: 'morpeko', homeHeight: 0, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'cat', mouthVibe: 'wide', tagline: '맛있는 음식 앞에서 무장해제되는 반전 매력의 미식가 상' },
  { slug: 'aipom', homeHeight: 0, homeSilhouette: 2, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '재치 있는 농담과 쾌활한 에너지로 웃음을 책임지는 유쾌파' },

  // =========================================================================
  // CELL h0_s3 : 아담 × 떡대·단단·머슬 (20)
  // =========================================================================
  { slug: 'squirtle', homeHeight: 0, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '동그란 웃음 뒤에 의리 넘치는 리더십을 숨긴 매력쟁이' },
  { slug: 'mudkip', homeHeight: 0, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '순박한 눈망울과 의외의 탄탄함이 공존하는 호감형' },
  { slug: 'turtwig', homeHeight: 0, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '차분하고 믿음직한 미소로 안정감을 주는 착실파' },
  { slug: 'chespin', homeHeight: 0, homeSilhouette: 3, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '유쾌한 미소와 단단한 멘탈로 곁을 지켜주는 든든 귀요미' },
  { slug: 'tinkatink', homeHeight: 0, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '아담한 체구로 당차게 목표를 이뤄내는 야무진 반전 매력' },

  { slug: 'cubone', homeHeight: 0, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '과묵한 인상 속에 깊은 서사와 여린 마음을 간직한 매력파' },
  { slug: 'houndour', homeHeight: 0, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '쿨한 첫인상과 달리 내 편을 끝까지 지키는 의리파 시크견' },
  { slug: 'aron', homeHeight: 0, homeSilhouette: 3, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '단단한 외면과 맑은 눈동자가 대비되는 담백한 매력' },
  { slug: 'jangmo-o', homeHeight: 0, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '흔들림 없는 자존감과 고전적인 멋이 흐르는 단단한 인상' },
  { slug: 'tinkatuff', homeHeight: 0, homeSilhouette: 3, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'wide', tagline: '자기만의 확실한 취향과 당찬 에너지를 뽐내는 걸크러시 매력' },

  { slug: 'tinkaton', homeHeight: 0, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'wide', tagline: '귀여운 미소와 압도적 추진력의 완벽한 갭모에 아이콘' },
  { slug: 'mawile', homeHeight: 0, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '우아하고 얌전한 첫인상 뒤에 강렬한 반전을 숨긴 매력녀남' },
  { slug: 'gible', homeHeight: 0, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'wide', tagline: '당돌하고 호탕한 에너지로 존재감을 각인시키는 개성파' },
  { slug: 'larvitar', homeHeight: 0, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '묵직한 눈빛과 흔들리지 않는 고집이 멋진 대기만성형' },
  { slug: 'tyrogue', homeHeight: 0, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '군더더기 없는 탄탄함과 성실한 눈빛의 노력형 매력' },

  { slug: 'bulbasaur', homeHeight: 0, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '어른스럽고 배려 깊은 태도로 모두에게 신뢰받는 든든파' },
  { slug: 'growlithe', homeHeight: 0, homeSilhouette: 3, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '따뜻한 충성심과 씩씩한 미소가 빛나는 대형견 재질 아담형' },
  { slug: 'rockruff', homeHeight: 0, homeSilhouette: 3, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '솔직한 애정 표현과 단단한 의리가 매력인 멍뭉미 정석' },
  { slug: 'pancham', homeHeight: 0, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '센 척하지만 사실 정이 넘치는 허당미 가득 반전 귀요미' },
  { slug: 'stufful', homeHeight: 0, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '보송한 비주얼에 탄탄한 반전 힘을 숨긴 사랑스러운 곰돌이 상' },

  // =========================================================================
  // CELL h0_s4 : 아담 × 포근·볼륨·듬직 (20)
  // =========================================================================
  { slug: 'jigglypuff', homeHeight: 0, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '동그란 눈망울과 달콤한 목소리로 마음을 무장해제시키는 매력' },
  { slug: 'togedemaru', homeHeight: 0, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '동글동글 복슬한 인상으로 안아주고 싶은 친근 귀요미' },
  { slug: 'marill', homeHeight: 0, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '청량하고 둥근 미소로 첫 만남의 어색함을 녹이는 순둥이' },
  { slug: 'swablu', homeHeight: 0, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '솜사탕처럼 포근하고 깔끔한 감성을 지닌 힐링 비주얼' },
  { slug: 'fidough', homeHeight: 0, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '갓 구운 빵처럼 고소하고 포근한 행복감을 주는 멍뭉미' },

  { slug: 'buneary', homeHeight: 0, homeSilhouette: 4, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '보송한 매력 속에 새침한 귀여움이 숨어 있는 토끼 상' },
  { slug: 'minccino', homeHeight: 0, homeSilhouette: 4, subCluster: 'chic', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '깔끔한 취향과 부드러운 카리스마가 공존하는 단정 귀요미' },
  { slug: 'cinccino', homeHeight: 0, homeSilhouette: 4, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '포근한 우아함과 도도한 센스를 겸비한 럭셔리 솜털 매력' },
  { slug: 'wooloo', homeHeight: 0, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '마이웨이 평온함으로 주변까지 차분하게 만드는 몽글 감성' },
  { slug: 'whimsicott', homeHeight: 0, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'cat', mouthVibe: 'wide', tagline: '바람처럼 산뜻하고 톡톡 튀는 장난기의 솜사탕 요정 상' },

  { slug: 'sableye', homeHeight: 0, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '보석처럼 반짝이는 시선과 유니크한 개성의 힙스터 매력' },
  { slug: 'murkrow', homeHeight: 0, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '밤하늘 같은 미스터리한 분위기와 영리한 센스의 소유자' },
  { slug: 'misdreavus', homeHeight: 0, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'wide', tagline: '장난스러운 미소 뒤에 오묘한 아우라가 흐르는 매력파' },
  { slug: 'marshadow', homeHeight: 0, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '아담한 그림자 속에 압도적 실력과 시크함을 숨긴 숨은 고수' },
  { slug: 'deino', homeHeight: 0, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'wide', tagline: '앞머리 너머 은근한 호기심이 반짝이는 시크 댕댕 매력' },

  { slug: 'piplup', homeHeight: 0, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '자존심은 세지만 결국 애교가 넘치는 미워할 수 없는 매력' },
  { slug: 'spheal', homeHeight: 0, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '웃는 얼굴만 봐도 기분이 좋아지는 둥글둥글 해피 바이러스' },
  { slug: 'teddiursa', homeHeight: 0, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '꿀처럼 달콤한 다정함으로 마음을 사로잡는 아기곰 매력' },
  { slug: 'wooper', homeHeight: 0, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '아무 걱정 없는 해맑은 표정으로 스트레스를 날리는 힐링 상' },
  { slug: 'psyduck', homeHeight: 0, homeSilhouette: 4, subCluster: 'warm', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'wide', tagline: '살짝 엉뚱한 허당미가 오히려 치명적인 친근 매력파' },

  // =========================================================================
  // CELL h1_s0 : 표준 × 슬림·여리 (20)
  // =========================================================================
  { slug: 'sylveon', homeHeight: 1, homeSilhouette: 0, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '리본처럼 부드러운 다정함으로 상대의 마음을 감싸는 로맨틱파' },
  { slug: 'bellossom', homeHeight: 1, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '햇살 아래 춤추는 듯 화사하고 상큼한 미소의 소유자' },
  { slug: 'lilligant', homeHeight: 1, homeSilhouette: 0, subCluster: 'cute', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'cute', tagline: '단아한 미소와 청초한 분위기가 돋보이는 첫사랑 재질' },
  { slug: 'ribombee', homeHeight: 1, homeSilhouette: 0, subCluster: 'cute', faceShape: 'vline', eyeType: 'puppy', mouthVibe: 'cute', tagline: '세심한 배려와 산뜻한 에너지를 전하는 섬세한 다정파' },
  { slug: 'florges', homeHeight: 1, homeSilhouette: 0, subCluster: 'cute', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '꽃향기처럼 우아하고 포근한 감성으로 시선을 끄는 매력' },

  { slug: 'espeon', homeHeight: 1, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '지적이고 세련된 눈빛으로 상대의 마음을 읽는 우아한 고양이 상' },
  { slug: 'glaceon', homeHeight: 1, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '겨울 아침처럼 투명하고 도도한 쿨톤 아우라의 정석' },
  { slug: 'froslass', homeHeight: 1, homeSilhouette: 0, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'cute', tagline: '서늘하면서도 기품 있는 분위기로 시선을 붙드는 신비주의 매력' },
  { slug: 'roserade', homeHeight: 1, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '화려한 센스와 도도한 여유가 어우러진 매혹적인 스타일리시파' },
  { slug: 'gothitelle', homeHeight: 1, homeSilhouette: 0, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '깊이 있는 시선과 차분한 카리스마의 드라마틱 감성파' },

  { slug: 'umbreon', homeHeight: 1, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '달빛처럼 조용하지만 잊히지 않는 짙은 여운의 쿨시크 아이콘' },
  { slug: 'weavile', homeHeight: 1, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'wide', tagline: '날카로운 눈매와 압도적 센스로 분위기를 주도하는 치명 매력' },
  { slug: 'mismagius', homeHeight: 1, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'long', eyeType: 'cat', mouthVibe: 'wide', tagline: '오묘한 미소로 대화에 빠져들게 만드는 매혹적인 개성파' },
  { slug: 'absol', homeHeight: 1, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '차가워 보이지만 누구보다 진중하게 상대를 아끼는 쿨뷰티' },
  { slug: 'meowstic', homeHeight: 1, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '절제된 표정과 또렷한 눈빛이 돋보이는 시크 캣 페이스의 정석' },

  { slug: 'leafeon', homeHeight: 1, homeSilhouette: 0, subCluster: 'warm', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '숲길 산책처럼 청량하고 편안한 휴식을 주는 내추럴 매력' },
  { slug: 'vaporeon', homeHeight: 1, homeSilhouette: 0, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '부드럽게 스며드는 유연한 배려와 맑은 분위기의 소유자' },
  { slug: 'altaria', homeHeight: 1, homeSilhouette: 0, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '구름처럼 폭신한 감성과 감미로운 목소리의 로맨틱 힐러' },
  { slug: 'togekiss', homeHeight: 1, homeSilhouette: 0, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '함께 있으면 평화롭고 기분 좋은 웃음이 피어나는 축복형 매력' },
  { slug: 'audino', homeHeight: 1, homeSilhouette: 0, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '상대의 이야기를 진심으로 경청해 주는 최고의 공감 천사' },

  // =========================================================================
  // CELL h1_s1 : 표준 × 표준·밸런스 (20)
  // =========================================================================
  { slug: 'raichu', homeHeight: 1, homeSilhouette: 1, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '친근한 미소와 어른스러운 센스를 고루 갖춘 워너비 호감형' },
  { slug: 'flareon', homeHeight: 1, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '포근한 눈빛과 따뜻한 체온이 느껴지는 폭신한 애정파' },
  { slug: 'azumarill', homeHeight: 1, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '동그란 미소 뒤에 의외의 듬직함을 갖춘 반전 매력파' },
  { slug: 'furret', homeHeight: 1, homeSilhouette: 1, subCluster: 'cute', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'cute', tagline: '산책길에 손잡고 걷고 싶은 포근하고 경쾌한 데이트 메이트' },
  { slug: 'boltund', homeHeight: 1, homeSilhouette: 1, subCluster: 'cute', faceShape: 'long', eyeType: 'puppy', mouthVibe: 'wide', tagline: '밝은 에너지와 시원한 미소로 호감을 부르는 대형 멍뭉미' },

  { slug: 'ninetales', homeHeight: 1, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '우아한 선과 고혹적인 눈빛이 어우러진 클래식 여우 상' },
  { slug: 'persian', homeHeight: 1, homeSilhouette: 1, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '여유로운 태도와 세련된 아우라의 도심형 시크 고양이 상' },
  { slug: 'delcatty', homeHeight: 1, homeSilhouette: 1, subCluster: 'chic', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'cute', tagline: '자유롭고 품위 있는 분위기로 시선을 사로잡는 우아한 매력' },
  { slug: 'braixen', homeHeight: 1, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '세련된 스타일 감각과 톡톡 튀는 자신감의 트렌디 여우 상' },
  { slug: 'liepard', homeHeight: 1, homeSilhouette: 1, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'wide', tagline: '매혹적인 눈빛과 유연한 매너가 돋보이는 카리스마 캣 페이스' },

  { slug: 'jolteon', homeHeight: 1, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '짜릿한 위트와 날렵한 이목구비가 빛나는 스파크 매력' },
  { slug: 'luxray', homeHeight: 1, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '강렬하고 깊은 눈빛으로 첫눈에 존재감을 각인시키는 카리스마' },
  { slug: 'lycanroc', homeHeight: 1, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '군더더기 없는 샤프함과 믿음직한 직진 매력의 늑대 상' },
  { slug: 'houndoom', homeHeight: 1, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '다크 시크한 첫인상과 달리 내 사람에게 따뜻한 반전 카리스마' },
  { slug: 'mightyena', homeHeight: 1, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'wide', tagline: '쿨한 인상 속에 끈끈한 팀워크와 의리를 지닌 시크 울프' },

  { slug: 'ampharos', homeHeight: 1, homeSilhouette: 1, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '어두운 밤 등대처럼 곁을 환하게 비춰주는 따뜻한 안정감' },
  { slug: 'bayleef', homeHeight: 1, homeSilhouette: 1, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '싱그러운 미소와 기분 좋은 향기 같은 상쾌한 첫인상' },
  { slug: 'quilava', homeHeight: 1, homeSilhouette: 1, subCluster: 'warm', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '담백하고 편안한 인상 속에 은근한 열정을 품은 훈훈 매력' },
  { slug: 'wartortle', homeHeight: 1, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '듬직한 밸런스와 센스 있는 매너가 돋보이는 깔끔 호감형' },
  { slug: 'dachsbun', homeHeight: 1, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '보기만 해도 마음이 따뜻해지는 달콤하고 다정한 반려견 상' },

  // =========================================================================
  // CELL h1_s2 : 표준 × 슬림탄탄·민첩 (20)
  // =========================================================================
  { slug: 'lopunny', homeHeight: 1, homeSilhouette: 2, subCluster: 'cute', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '발랄한 에너지와 탄탄한 매력의 러블리 스포티 아이콘' },
  { slug: 'cinderace', homeHeight: 1, homeSilhouette: 2, subCluster: 'cute', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'wide', tagline: '환한 자신감과 경쾌한 리듬으로 데이트를 이끄는 에이스' },
  { slug: 'mienshao', homeHeight: 1, homeSilhouette: 2, subCluster: 'cute', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '우아하고 날렵한 선이 조화로운 세련된 액티브 매력' },
  { slug: 'ambipom', homeHeight: 1, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '유쾌한 센스와 재치 넘치는 리액션의 분위기 메이커' },
  { slug: 'floatzel', homeHeight: 1, homeSilhouette: 2, subCluster: 'cute', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '시원한 웃음과 믿음직한 순발력을 겸비한 청량 스포티파' },

  { slug: 'meowscarada', homeHeight: 1, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '화려한 센스와 미스터리한 미소로 마음을 사로잡는 마술사 매력' },
  { slug: 'tsareena', homeHeight: 1, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '당당한 눈빛과 압도적 아우라가 돋보이는 쿨한 퀸 매력' },
  { slug: 'zoroark', homeHeight: 1, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '쉽게 속내를 보이지 않아 더 끌리는 치명적인 카리스마' },
  { slug: 'latias', homeHeight: 1, homeSilhouette: 2, subCluster: 'chic', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '영리하고 세련된 감수성으로 상대를 배려하는 맑은 매력' },
  { slug: 'meloetta', homeHeight: 1, homeSilhouette: 2, subCluster: 'chic', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '우아한 감성과 발랄한 리듬을 자유자재로 오가는 아티스트' },

  { slug: 'lucario', homeHeight: 1, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '올곧은 눈빛과 절제된 카리스마의 정석, 모두의 이상형 아이콘' },
  { slug: 'greninja', homeHeight: 1, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '과묵하지만 결정적 순간에 빛나는 쿨하고 날렵한 닌자 매력' },
  { slug: 'infernape', homeHeight: 1, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '뜨거운 열정과 단단한 실력으로 신뢰를 얻는 액티브 리더' },
  { slug: 'gallade', homeHeight: 1, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '단정한 매너와 상대를 지켜주는 기사도 정신의 젠틀 샤프형' },
  { slug: 'scizor', homeHeight: 1, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '세련된 레드 포인트처럼 강렬하고 깔끔한 도시형 카리스마' },

  { slug: 'pawmot', homeHeight: 1, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '친근한 미소와 지칠 줄 모르는 활력의 믿음직한 파트너' },
  { slug: 'hawlucha', homeHeight: 1, homeSilhouette: 2, subCluster: 'warm', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '유쾌한 쇼맨십과 의리 넘치는 성격으로 시선을 끄는 매력파' },
  { slug: 'breloom', homeHeight: 1, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '순한 얼굴 뒤에 단단한 추진력을 갖춘 반전 매력의 소유자' },
  { slug: 'dewott', homeHeight: 1, homeSilhouette: 2, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '꾸준한 자기 관리와 성실한 매너가 돋보이는 훈남훈녀 상' },
  { slug: 'cyclizar', homeHeight: 1, homeSilhouette: 2, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '어디든 함께 떠나고 싶은 시원하고 편안한 드라이브 메이트' },

  // =========================================================================
  // CELL h1_s3 : 표준 × 떡대·단단·머슬 (20)
  // =========================================================================
  { slug: 'heracross', homeHeight: 1, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '단단한 외면과 순둥한 눈빛이 공존하는 믿음직한 호감파' },
  { slug: 'donphan', homeHeight: 1, homeSilhouette: 3, subCluster: 'cute', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '묵직한 추진력과 순박한 의리로 마음을 여는 듬직 귀요미' },
  { slug: 'sandslash', homeHeight: 1, homeSilhouette: 3, subCluster: 'cute', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '단단해 보이지만 사실 다정하고 꼼꼼한 반전 매력의 소유자' },
  { slug: 'marowak', homeHeight: 1, homeSilhouette: 3, subCluster: 'cute', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '내 사람을 향한 깊은 정과 단단한 책임감을 지닌 진국형' },
  { slug: 'poliwrath', homeHeight: 1, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'wide', tagline: '탄탄한 피지컬과 쾌활한 에너지가 매력인 호탕한 파트너' },

  { slug: 'bisharp', homeHeight: 1, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '절도 있는 태도와 날 선 센스로 분위기를 압도하는 리더형' },
  { slug: 'armarouge', homeHeight: 1, homeSilhouette: 3, subCluster: 'chic', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '당당한 품격과 뜨거운 신념이 빛나는 클래식 나이트 매력' },
  { slug: 'toxtricity', homeHeight: 1, homeSilhouette: 3, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'wide', tagline: '자유분방한 록스타 감성과 치명적인 힙합 아우라의 개성파' },
  { slug: 'obstagoon', homeHeight: 1, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'cat', mouthVibe: 'wide', tagline: '거침없는 매력 뒤에 유쾌한 의리를 숨긴 카리스마 반항아' },
  { slug: 'kleavor', homeHeight: 1, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '거친 듯 세련된 야성미와 묵직한 존재감의 개성 강자' },

  { slug: 'nidoking', homeHeight: 1, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '압도적인 존재감과 든든한 보호 본능을 자극하는 클래식 킹' },
  { slug: 'kabutops', homeHeight: 1, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '군더더기 없이 날렵하고 샤프한 실루엣의 쿨한 실력파' },
  { slug: 'aerodactyl', homeHeight: 1, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '거침없는 추진력과 강렬한 눈빛으로 시선을 끄는 와일드 매력' },
  { slug: 'typhlosion', homeHeight: 1, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'oval', eyeType: 'sharp', mouthVibe: 'wide', tagline: '평소엔 차분하지만 마음을 열면 뜨겁게 타오르는 반전 열정파' },
  { slug: 'samurott', homeHeight: 1, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '품격 있는 침착함과 단단한 결단력의 사무라이 카리스마' },

  { slug: 'blastoise', homeHeight: 1, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '어떤 비바람에도 든든하게 방패가 되어주는 믿음직한 큰형님·큰언니' },
  { slug: 'chesnaught', homeHeight: 1, homeSilhouette: 3, subCluster: 'warm', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '넓은 어깨와 따뜻한 배려심으로 안정감을 주는 수호자 매력' },
  { slug: 'skeledirge', homeHeight: 1, homeSilhouette: 3, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '유쾌하고 넉넉한 리듬감으로 곁을 편안하게 채우는 듬직파' },
  { slug: 'machamp', homeHeight: 1, homeSilhouette: 3, subCluster: 'warm', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '탄탄한 피지컬만큼이나 시원하고 솔직한 성격의 직진 매력' },
  { slug: 'annihilape', homeHeight: 1, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'wide', tagline: '강렬한 에너지 뒤에 솔직하고 화끈한 의리를 품은 반전파' },

  // =========================================================================
  // CELL h1_s4 : 표준 × 포근·볼륨·듬직 (20)
  // =========================================================================
  { slug: 'clefable', homeHeight: 1, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '달빛 아래 다정하게 웃어주는 포근하고 사랑스러운 감성파' },
  { slug: 'wigglytuff', homeHeight: 1, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '말랑말랑한 친근함과 넉넉한 웃음으로 호감을 부르는 매력' },
  { slug: 'chansey', homeHeight: 1, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '만나는 사람마다 행복을 나눠주는 따뜻한 힐링의 대명사' },
  { slug: 'blissey', homeHeight: 1, homeSilhouette: 4, subCluster: 'cute', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'cute', tagline: '깊은 다정함과 포용력으로 지친 하루를 녹여주는 천사 상' },
  { slug: 'clodsire', homeHeight: 1, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '느긋하고 둥근 매력으로 이유 없이 계속 보게 되는 힐링 아이콘' },

  { slug: 'indeedee', homeHeight: 1, homeSilhouette: 4, subCluster: 'chic', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'cute', tagline: '세심한 매너와 차분한 배려가 돋보이는 품격 있는 다정파' },
  { slug: 'slowking', homeHeight: 1, homeSilhouette: 4, subCluster: 'chic', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '여유로운 유머 속에 번뜩이는 지성을 숨긴 위트 만점 매력' },
  { slug: 'vileplume', homeHeight: 1, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '화사한 존재감과 여유로운 마이웨이 감성이 어우러진 개성파' },
  { slug: 'oinkologne', homeHeight: 1, homeSilhouette: 4, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '기분 좋은 향기와 당당한 자신감으로 시선을 끄는 센스파' },
  { slug: 'musharna', homeHeight: 1, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '몽환적이고 잔잔한 분위기로 깊은 대화를 부르는 감성형' },

  { slug: 'gengar', homeHeight: 1, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'wide', tagline: '장난스러운 미소와 치명적인 힙함을 동시에 지닌 인기 끝판왕' },
  { slug: 'ursaring', homeHeight: 1, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '묵직한 카리스마 뒤에 내 사람을 챙기는 듬직한 곰 상' },
  { slug: 'grimmsnarl', homeHeight: 1, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'cat', mouthVibe: 'wide', tagline: '강렬한 개성과 카리스마로 한 번 보면 잊히지 않는 매력파' },
  { slug: 'honchkrow', homeHeight: 1, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '중후한 보스 기질과 세련된 여유가 빛나는 클래식 카리스마' },
  { slug: 'walrein', homeHeight: 1, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '위엄 있는 인상과 듬직한 포용력을 동시에 지닌 대장부 매력' },

  { slug: 'quagsire', homeHeight: 1, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '세상 태평한 미소로 함께 있으면 웃음이 끊이지 않는 순둥이' },
  { slug: 'slowbro', homeHeight: 1, homeSilhouette: 4, subCluster: 'warm', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'wide', tagline: '느긋한 템포와 포근한 여유로 마음을 편하게 만드는 힐링파' },
  { slug: 'bellibolt', homeHeight: 1, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '통통 튀는 리액션과 푸근한 유머 감각의 친화력 만렙' },
  { slug: 'ludicolo', homeHeight: 1, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '어디서나 유쾌한 리듬으로 분위기를 띄우는 해피 에너지파' },
  { slug: 'munchlax', homeHeight: 1, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '맛집 투어를 함께하면 세상 제일 행복한 듬직한 미식 파트너' },

  // =========================================================================
  // CELL h2_s0 : 장신 × 슬림·여리 (20)
  // =========================================================================
  { slug: 'gardevoir', homeHeight: 2, homeSilhouette: 0, subCluster: 'cute', faceShape: 'vline', eyeType: 'gentle', mouthVibe: 'cute', tagline: '우아한 기품과 헌신적인 다정함의 정석, 로맨틱 첫사랑 아이콘' },
  { slug: 'primarina', homeHeight: 2, homeSilhouette: 0, subCluster: 'cute', faceShape: 'long', eyeType: 'puppy', mouthVibe: 'cute', tagline: '맑은 감성과 화사한 존재감으로 무대를 채우는 로맨틱 디바' },
  { slug: 'meganium', homeHeight: 2, homeSilhouette: 0, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '봄바람처럼 온화한 미소로 주변을 환하게 밝히는 치유형 매력' },
  { slug: 'aurorus', homeHeight: 2, homeSilhouette: 0, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '오로라처럼 영롱하고 우아한 분위기를 품은 신비로운 다정파' },
  { slug: 'dragonair', homeHeight: 2, homeSilhouette: 0, subCluster: 'cute', faceShape: 'vline', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '길고 유려한 선과 맑은 아우라가 돋보이는 청순 신비 상' },

  { slug: 'milotic', homeHeight: 2, homeSilhouette: 0, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'cute', tagline: '말이 필요 없는 압도적 우아함과 세련된 아름다움의 상징' },
  { slug: 'serperior', homeHeight: 2, homeSilhouette: 0, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '기품 있는 시선과 당당한 여유가 흐르는 로열 시크 아이콘' },
  { slug: 'hatterene', homeHeight: 2, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'gentle', mouthVibe: 'cute', tagline: '고요하고 신비로운 카리스마로 호기심을 자극하는 몽환 매력' },
  { slug: 'suicune', homeHeight: 2, homeSilhouette: 0, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '북풍처럼 청명하고 고고한 아우라의 쿨뷰티 레전드' },
  { slug: 'virizion', homeHeight: 2, homeSilhouette: 0, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '단아한 품격과 날렵한 세련미를 겸비한 귀족형 스타일' },

  { slug: 'darkrai', homeHeight: 2, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '깊고 미스터리한 눈빛으로 강렬한 여운을 남기는 다크 시크' },
  { slug: 'deoxys', homeHeight: 2, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '독보적인 개성과 샤프한 지성이 돋보이는 미래지향적 매력' },
  { slug: 'mewtwo', homeHeight: 2, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '압도적인 지성과 흔들리지 않는 카리스마의 절대적 존재감' },
  { slug: 'latios', homeHeight: 2, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '청량하고 지적인 눈빛으로 신뢰를 주는 스마트 젠틀 카리스마' },
  { slug: 'inteleon', homeHeight: 2, homeSilhouette: 0, subCluster: 'sharp', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '완벽한 수트 핏이 어울리는 쿨하고 영리한 에이전트 상' },

  { slug: 'lugia', homeHeight: 2, homeSilhouette: 0, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '바다처럼 깊고 넓은 포용력으로 마음을 안아주는 우아한 수호자' },
  { slug: 'cresselia', homeHeight: 2, homeSilhouette: 0, subCluster: 'warm', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'cute', tagline: '포근한 달빛처럼 편안한 밤을 선물하는 섬세한 로맨티스트' },
  { slug: 'xerneas', homeHeight: 2, homeSilhouette: 0, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '기품 있는 온기와 싱그러운 생명력이 느껴지는 빛나는 매력' },
  { slug: 'articuno', homeHeight: 2, homeSilhouette: 0, subCluster: 'warm', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'cute', tagline: '고고한 첫인상 속에 맑고 부드러운 배려를 품은 우아한 매력' },
  { slug: 'sawsbuck', homeHeight: 2, homeSilhouette: 0, subCluster: 'warm', faceShape: 'long', eyeType: 'puppy', mouthVibe: 'neutral', tagline: '계절의 변화를 함께 걷고 싶은 담백하고 따뜻한 내추럴 장신형' },

  // =========================================================================
  // CELL h2_s1 : 장신 × 표준·밸런스 (20)
  // =========================================================================
  { slug: 'rapidash', homeHeight: 2, homeSilhouette: 1, subCluster: 'cute', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '시원시원한 비율과 화사한 에너지가 빛나는 청량 미남미녀 상' },
  { slug: 'gogoat', homeHeight: 2, homeSilhouette: 1, subCluster: 'cute', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '편안하고 믿음직한 미소로 곁에 기대고 싶은 다정한 장신형' },
  { slug: 'farigiraf', homeHeight: 2, homeSilhouette: 1, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '유쾌한 센스와 호감 가는 여유로움을 겸비한 훈훈 개성파' },
  { slug: 'flamigo', homeHeight: 2, homeSilhouette: 1, subCluster: 'cute', faceShape: 'vline', eyeType: 'puppy', mouthVibe: 'cute', tagline: '화사한 포인트와 시원한 사교성으로 눈길을 끄는 인싸 매력' },
  { slug: 'pidgeot', homeHeight: 2, homeSilhouette: 1, subCluster: 'cute', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '당당하고 깔끔한 인상으로 호감을 부르는 클래식 훈남훈녀' },

  { slug: 'delphox', homeHeight: 2, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '지적이고 신비로운 눈빛으로 깊은 대화를 이끄는 우아한 여우 상' },
  { slug: 'pyroar', homeHeight: 2, homeSilhouette: 1, subCluster: 'chic', faceShape: 'angular', eyeType: 'cat', mouthVibe: 'wide', tagline: '당당한 눈빛과 화려한 카리스마가 돋보이는 로열 리더 매력' },
  { slug: 'cobalion', homeHeight: 2, homeSilhouette: 1, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'cute', tagline: '흔들림 없는 원칙과 절제된 매너가 빛나는 귀공자·귀부인 상' },
  { slug: 'spectrier', homeHeight: 2, homeSilhouette: 1, subCluster: 'chic', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '고요하고 우아한 시크함으로 시선을 끄는 미스터리 장신형' },
  { slug: 'chien-pao', homeHeight: 2, homeSilhouette: 1, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'wide', tagline: '차갑고 매혹적인 선 속에 날렵한 카리스마를 품은 쿨캣 매력' },

  { slug: 'decidueye', homeHeight: 2, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '차분한 집중력과 세련된 아우라로 마음을 저격하는 스나이퍼 매력' },
  { slug: 'corviknight', homeHeight: 2, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'cute', tagline: '듬직한 쿨함과 깔끔한 기사 매너가 돋보이는 도시형 카리스마' },
  { slug: 'yveltal', homeHeight: 2, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '강렬한 존재감과 드라마틱한 분위기로 압도하는 카리스마' },
  { slug: 'rayquaza', homeHeight: 2, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '하늘 위를 누비는 듯 시원하고 압도적인 스케일의 레전드 매력' },
  { slug: 'zapdos', homeHeight: 2, homeSilhouette: 1, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '짜릿한 에너지와 직관적인 결단력이 빛나는 번개 카리스마' },

  { slug: 'ho-oh', homeHeight: 2, homeSilhouette: 1, subCluster: 'warm', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '무지개처럼 화려하면서도 따뜻한 품격을 전하는 축복의 아이콘' },
  { slug: 'moltres', homeHeight: 2, homeSilhouette: 1, subCluster: 'warm', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '화려한 존재감 속에 뜨거운 진심과 열정을 담은 로맨틱파' },
  { slug: 'wyrdeer', homeHeight: 2, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '어른스럽고 포근한 여유로 곁을 지켜주는 든든한 힐링 장신형' },
  { slug: 'braviary', homeHeight: 2, homeSilhouette: 1, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '넓은 품과 의리 넘치는 용기로 신뢰감을 주는 시원한 매력' },
  { slug: 'flygon', homeHeight: 2, homeSilhouette: 1, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '친근한 눈빛과 자유로운 낭만을 품은 사막의 감성 여행가' },

  // =========================================================================
  // CELL h2_s2 : 장신 × 슬림탄탄·민첩 (20)
  // =========================================================================
  { slug: 'blaziken', homeHeight: 2, homeSilhouette: 2, subCluster: 'cute', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '시원한 비율과 뜨거운 열정이 어우러진 스포티 인기 아이콘' },
  { slug: 'quaquaval', homeHeight: 2, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '화려한 리듬감과 긍정 에너지로 시선을 사로잡는 매력 댄서' },
  { slug: 'zebstrika', homeHeight: 2, homeSilhouette: 2, subCluster: 'cute', faceShape: 'long', eyeType: 'puppy', mouthVibe: 'wide', tagline: '시원시원한 추진력과 세련된 흑백 매력이 돋보이는 액티브형' },
  { slug: 'noivern', homeHeight: 2, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '음악과 밤공기를 사랑할 것 같은 힙하고 자유로운 매력파' },
  { slug: 'talonflame', homeHeight: 2, homeSilhouette: 2, subCluster: 'cute', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'cute', tagline: '경쾌한 스피드와 밝은 에너지로 활력을 전하는 청량 스포티형' },

  { slug: 'sceptile', homeHeight: 2, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '여유로운 미소와 완벽한 피지컬 밸런스의 쿨한 에이스' },
  { slug: 'ceruledge', homeHeight: 2, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '푸른 불꽃처럼 시크하고 치명적인 분위기의 다크 나이트 아이콘' },
  { slug: 'dragapult', homeHeight: 2, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '느긋하면서도 압도적인 센스를 뽐내는 트렌디 힙스터 장신형' },
  { slug: 'zeraora', homeHeight: 2, homeSilhouette: 2, subCluster: 'chic', faceShape: 'vline', eyeType: 'cat', mouthVibe: 'neutral', tagline: '번개처럼 민첩하고 시크한 츤데레 매력의 스타일리시 강자' },
  { slug: 'miraidon', homeHeight: 2, homeSilhouette: 2, subCluster: 'chic', faceShape: 'long', eyeType: 'cat', mouthVibe: 'neutral', tagline: '세련된 미래 감성과 여유로운 카리스마의 스마트 에이스' },

  { slug: 'garchomp', homeHeight: 2, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '압도적인 존재감과 빈틈없는 실력으로 신뢰를 얻는 챔피언 상' },
  { slug: 'haxorus', homeHeight: 2, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '강렬한 눈빛과 묵직한 결단력이 빛나는 샤프 카리스마' },
  { slug: 'raikou', homeHeight: 2, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'cat', mouthVibe: 'wide', tagline: '거침없이 달리는 번개처럼 시원하고 카리스마 넘치는 와일드파' },
  { slug: 'scolipede', homeHeight: 2, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '독특한 카리스마와 당당한 실루엣으로 시선을 끄는 개성파' },
  { slug: 'hydreigon', homeHeight: 2, homeSilhouette: 2, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '강렬한 다크 카리스마 뒤에 의외의 반전 매력을 숨긴 강자' },

  { slug: 'charizard', homeHeight: 2, homeSilhouette: 2, subCluster: 'warm', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '누구나 한 번쯤 반하는 뜨거운 열정과 듬직한 리더십의 상징' },
  { slug: 'koraidon', homeHeight: 2, homeSilhouette: 2, subCluster: 'warm', faceShape: 'long', eyeType: 'puppy', mouthVibe: 'wide', tagline: '화끈한 에너지와 순수한 호기심이 공존하는 대형견 같은 장신형' },
  { slug: 'tapu-koko', homeHeight: 2, homeSilhouette: 2, subCluster: 'warm', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '유쾌한 호기심과 빠른 결단력으로 일상을 특별하게 만드는 매력' },
  { slug: 'urshifu', homeHeight: 2, homeSilhouette: 2, subCluster: 'warm', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '단단한 내면과 정직한 카리스마로 든든함을 주는 무도가 매력' },
  { slug: 'palafin', homeHeight: 2, homeSilhouette: 2, subCluster: 'warm', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '평소엔 다정하고 위기엔 히어로처럼 나서는 설레는 반전 매력' },

  // =========================================================================
  // CELL h2_s3 : 장신 × 떡대·단단·머슬 (20)
  // =========================================================================
  { slug: 'arcanine', homeHeight: 2, homeSilhouette: 3, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'wide', tagline: '늠름한 비주얼과 포근한 충성심을 겸비한 대형견 매력 끝판왕' },
  { slug: 'mudsdale', homeHeight: 2, homeSilhouette: 3, subCluster: 'cute', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '흔들리지 않는 차분함과 듬직한 안정감이 돋보이는 진국형' },
  { slug: 'swampert', homeHeight: 2, homeSilhouette: 3, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '순한 미소 뒤에 압도적 듬직함을 갖춘 만능 믿음직 파트너' },
  { slug: 'torterra', homeHeight: 2, homeSilhouette: 3, subCluster: 'cute', faceShape: 'angular', eyeType: 'gentle', mouthVibe: 'wide', tagline: '나무 그늘처럼 언제든 기대어 쉴 수 있는 넉넉하고 든든한 매력' },
  { slug: 'feraligatr', homeHeight: 2, homeSilhouette: 3, subCluster: 'cute', faceShape: 'angular', eyeType: 'puppy', mouthVibe: 'wide', tagline: '호탕한 웃음과 든든한 피지컬로 시원한 호감을 주는 의리파' },

  { slug: 'kingambit', homeHeight: 2, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '압도적인 위엄과 흔들리지 않는 카리스마의 클래식 장군 매력' },
  { slug: 'incineroar', homeHeight: 2, homeSilhouette: 3, subCluster: 'chic', faceShape: 'angular', eyeType: 'cat', mouthVibe: 'wide', tagline: '화려한 자신감 뒤에 따뜻한 정을 숨긴 쇼맨십 츤데레 매력' },
  { slug: 'kommo-o', homeHeight: 2, homeSilhouette: 3, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'neutral', tagline: '단단한 품격과 세련된 리듬감을 갖춘 멋쟁이 파이터' },
  { slug: 'entei', homeHeight: 2, homeSilhouette: 3, subCluster: 'chic', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '중후한 카리스마와 묵직한 온기가 흐르는 전설의 듬직 매력' },
  { slug: 'solgaleo', homeHeight: 2, homeSilhouette: 3, subCluster: 'chic', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'wide', tagline: '태양처럼 당당하고 빛나는 아우라의 럭셔리 리더 상' },

  { slug: 'tyranitar', homeHeight: 2, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '산처럼 묵직한 존재감과 강렬한 눈빛의 압도적 카리스마' },
  { slug: 'salamence', homeHeight: 2, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '꿈을 향해 거침없이 날아오르는 야망과 열정의 드래곤 매력' },
  { slug: 'metagross', homeHeight: 2, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '냉철한 판단력과 단단한 신뢰감을 동시에 주는 스마트 강자' },
  { slug: 'zekrom', homeHeight: 2, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '굳건한 이상과 묵직한 아우라로 시선을 압도하는 다크 리더' },
  { slug: 'baxcalibur', homeHeight: 2, homeSilhouette: 3, subCluster: 'sharp', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '차가운 카리스마 속에 폭발적인 추진력을 품은 대물 매력' },

  { slug: 'pangoro', homeHeight: 2, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '거칠어 보이지만 약한 편을 먼저 챙기는 츤데레 의리파' },
  { slug: 'hariyama', homeHeight: 2, homeSilhouette: 3, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '시원한 호탕함과 넉넉한 품으로 마음을 사로잡는 큰그릇 매력' },
  { slug: 'aggron', homeHeight: 2, homeSilhouette: 3, subCluster: 'warm', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '강철처럼 단단하지만 자연과 사람을 아끼는 반전 순정파' },
  { slug: 'empoleon', homeHeight: 2, homeSilhouette: 3, subCluster: 'warm', faceShape: 'vline', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '품격 있는 자존심과 든든한 책임감이 돋보이는 젠틀 리더' },
  { slug: 'reshiram', homeHeight: 2, homeSilhouette: 3, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '순백의 기품과 진실한 온기를 품은 우아한 수호자 매력' },

  // =========================================================================
  // CELL h2_s4 : 장신 × 포근·볼륨·듬직 (20)
  // =========================================================================
  { slug: 'dragonite', homeHeight: 2, homeSilhouette: 4, subCluster: 'cute', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'wide', tagline: '듬직한 체격과 해맑은 미소의 완벽한 조합, 워너비 다정남녀' },
  { slug: 'goodra', homeHeight: 2, homeSilhouette: 4, subCluster: 'cute', faceShape: 'oval', eyeType: 'puppy', mouthVibe: 'cute', tagline: '반가우면 와락 안아주고 싶어지는 애교 넘치는 순둥 드래곤' },
  { slug: 'bewear', homeHeight: 2, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'cute', tagline: '포근한 곰돌이 비주얼과 넘치는 애정 표현의 치명적 귀요미' },
  { slug: 'lapras', homeHeight: 2, homeSilhouette: 4, subCluster: 'cute', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '상냥한 눈빛과 깊은 배려심으로 마음을 녹이는 바다의 천사' },
  { slug: 'cetitan', homeHeight: 2, homeSilhouette: 4, subCluster: 'cute', faceShape: 'round', eyeType: 'puppy', mouthVibe: 'wide', tagline: '커다란 체격에 해맑은 웃음이 빛나는 포근한 설원의 귀요미' },

  { slug: 'venusaur', homeHeight: 2, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '흔들리지 않는 여유와 넉넉한 품격이 흐르는 어른스러운 매력' },
  { slug: 'drampa', homeHeight: 2, homeSilhouette: 4, subCluster: 'chic', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '온화하고 유쾌한 여유 속에 내 사람을 지키는 반전 카리스마' },
  { slug: 'ursaluna', homeHeight: 2, homeSilhouette: 4, subCluster: 'chic', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '묵직하고 고즈넉한 분위기가 매력적인 깊이 있는 듬직파' },
  { slug: 'kyogre', homeHeight: 2, homeSilhouette: 4, subCluster: 'chic', faceShape: 'long', eyeType: 'sharp', mouthVibe: 'wide', tagline: '깊은 바다처럼 스케일이 남다른 시원하고 여유로운 카리스마' },
  { slug: 'wailord', homeHeight: 2, homeSilhouette: 4, subCluster: 'chic', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'wide', tagline: '압도적인 스케일과 느긋한 포용력으로 시선을 끄는 대인배' },

  { slug: 'gyarados', homeHeight: 2, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '강렬한 첫인상과 압도적 에너지로 시선을 단번에 사로잡는 매력' },
  { slug: 'groudon', homeHeight: 2, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '대지처럼 흔들리지 않는 묵직한 존재감의 스케일 끝판왕' },
  { slug: 'tyrantrum', homeHeight: 2, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'angular', eyeType: 'sharp', mouthVibe: 'wide', tagline: '당당한 왕의 기품과 거침없는 자신감이 빛나는 카리스마' },
  { slug: 'mamoswine', homeHeight: 2, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'neutral', tagline: '단단한 돌파력과 묵직한 리더십을 겸비한 와일드 듬직형' },
  { slug: 'volcarona', homeHeight: 2, homeSilhouette: 4, subCluster: 'sharp', faceShape: 'oval', eyeType: 'cat', mouthVibe: 'cute', tagline: '태양 같은 화려함과 신비로운 카리스마가 공존하는 매혹파' },

  { slug: 'snorlax', homeHeight: 2, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '보기만 해도 마음이 편안해지는 궁극의 포근·힐링 대명사' },
  { slug: 'kangaskhan', homeHeight: 2, homeSilhouette: 4, subCluster: 'warm', faceShape: 'oval', eyeType: 'gentle', mouthVibe: 'wide', tagline: '따뜻한 보살핌과 든든한 의리로 곁을 지켜주는 가족 같은 매력' },
  { slug: 'emboar', homeHeight: 2, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'sharp', mouthVibe: 'wide', tagline: '호탕한 웃음과 뜨거운 정으로 모두를 챙기는 화끈한 의리파' },
  { slug: 'tropius', homeHeight: 2, homeSilhouette: 4, subCluster: 'warm', faceShape: 'long', eyeType: 'gentle', mouthVibe: 'neutral', tagline: '달콤한 여유와 넉넉한 배려로 기분 좋은 휴식을 주는 힐링파' },
  { slug: 'slaking', homeHeight: 2, homeSilhouette: 4, subCluster: 'warm', faceShape: 'round', eyeType: 'gentle', mouthVibe: 'wide', tagline: '느긋한 주말 감성과 할 땐 확실히 하는 반전 매력의 소유자' },
];
