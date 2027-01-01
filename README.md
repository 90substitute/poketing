# 포켓팅 (Poketing)

**고정 15체격(칸당 64종) + 10차원 온디바이스 수학적 얼굴 유사도 분석 & 블라인드 소개팅 풀스택 웹앱**

- **프론트엔드 + 온디바이스 추론**: Vite + React + TypeScript + Tailwind CSS + `@mediapipe/tasks-vision` (외부 유료 AI API 미사용, 100% 브라우저 추론)
- **정적 배포 최적화**: GitHub Pages (`base: './'`, 상태 기반 탭 전환, `?debug=1` search/hash query 모두 지원)
- **백엔드 (Supabase)**: Auth(이메일 매직링크 / Google OAuth) + PostgreSQL + RLS + 비대칭 기하평균 매칭 RPC
- **데모 모드 폴백**: Supabase 환경변수 미설정 시에도 1단계(닮은 포켓몬 분석 + PNG 결과 카드 저장) 및 2단계(로컬 목업 프로필 16명 기반 소개팅·상호 성사 연락처 복사) 전체 UX 체험 가능
- **프라이버시 절대 원칙**: 얼굴 사진은 브라우저 메모리에서만 처리되며 서버·DB·스토리지·`localStorage` 어디에도 전송/저장하지 않고 분석 완료 즉시 `URL.revokeObjectURL()`로 해제합니다.

---

## 빠른 시작 (로컬 실행)

```bash
npm install
npm run dev
```

개발자 캘리브레이션 및 15 × 64 로스터 감사 패널을 확인하려면 URL 뒤에 `?debug=1` 또는 `#/?debug=1`을 붙여 접속하세요.

---

## 1. 빌드 타임 로스터 재생성 (`npm run build:roster`)

`src/data/roster.generated.json`은 커밋되어 있어 런타임 및 GitHub Actions 빌드에서 PokeAPI를 호출하지 않습니다. 시드 포켓몬(`scripts/curatedSeed.mjs`)을 수정하거나 로스터를 재생성하려면 아래 명령을 실행하세요.

```bash
npm run build:roster
```

### 파이프라인 동작 요약
1. `scripts/curatedSeed.mjs`의 엄선 호감형 300종(15체격 셀 × 각 20종, 서브클러스터별 5종)을 읽습니다.
2. PokeAPI(`pokemon-species/{slug}` → 기본 폼 `varieties`)에서 공식 한글명, 타입, 공식 일러스트 URL을 동시성 8 제한 + `.cache/pokeapi.json` 로컬 캐시로 검증·수집합니다. (오타 슬러그 404 시 즉시 에러 종료)
3. `|homeHeight - r| <= 1` 하드 제약과 서브클러스터 4종(`cute`, `chic`, `sharp`, `warm`) 균등 선발(각 16종)을 적용해 **15개 버킷 × 정확히 64종**을 배정합니다.
4. 각 버킷에 대해 시드 고정 표준정규 난수 $z \sim \mathcal{N}(0, I_{10})$ 4,000샘플 Coordinate Ascent를 실행해 전 종 예상 출현율이 `0.8% ~ 2.6%` 이내로 수렴하도록 `bias[bucketKey][pokemonId]`를 사전 계산합니다.
5. 15개 버킷·64종 무중복·한글명/일러스트 존재·출현율 범위 Assertion을 통과하면 `src/data/roster.generated.json`에 저장합니다.

---

## 2. Supabase 백엔드 구축 및 Redirect URL 등록

1. [Supabase](https://supabase.com/)에서 새 프로젝트를 생성합니다.
2. 좌측 메뉴 **SQL Editor** → **New query**를 열고 [`supabase/schema.sql`](./supabase/schema.sql) 전체 내용을 붙여넣은 뒤 **Run**을 실행합니다.
   - `public.profiles`, `public.private_contacts`, `public.likes` 테이블 생성
   - **연락처 유출 원천 차단 RLS**: `private_contacts`는 본인 또는 `likes` 테이블에 양방향 상호 하트가 모두 존재할 때만 `SELECT` 허용
   - RPC 함수 `get_recommended_matches(p_limit)` (비대칭 기하평균 점수 정렬, 연락처 미포함) 및 `get_mutual_matches()` (상호 성사 상대 + 해제된 연락처 반환) 생성
3. **Authentication → Providers**에서 사용할 로그인 수단을 활성화합니다.
   - **Email**: Magic Link (OTP) 활성화
   - **Google** (선택): Google Cloud OAuth Client ID / Secret 등록
4. **Authentication → URL Configuration**에서 아래 주소를 등록합니다.
   - **Site URL**: `https://<YOUR_GITHUB_USERNAME>.github.io/<YOUR_REPO_NAME>/`
   - **Redirect URLs**:
     - `http://localhost:5173/**` (로컬 개발용)
     - `https://<YOUR_GITHUB_USERNAME>.github.io/<YOUR_REPO_NAME>/**` (GitHub Pages 배포용)
5. **Project Settings → API**에서 `Project URL`과 `anon public` 키를 확인합니다.
   - 로컬 연동 시 `.env.example`을 복사해 `.env` 파일을 생성하고 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 채워 넣습니다.

---

## 3. GitHub Secrets 등록 및 GitHub Pages (Actions) 자동 배포

저장소에는 `.github/workflows/deploy.yml`이 이미 포함되어 있어 `main` 브랜치에 push하면 자동으로 빌드 및 배포됩니다.

1. GitHub 저장소의 **Settings → Secrets and variables → Actions → New repository secret**에서 아래 두 시크릿을 등록합니다. (데모 모드로만 배포하려면 비워 두어도 빌드는 정상 완료됩니다.)
   - `VITE_SUPABASE_URL`: Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase `anon public` API Key
2. 저장소의 **Settings → Pages → Build and deployment**로 이동합니다.
   - **Source**를 **`GitHub Actions`**로 선택합니다.
3. `main` 브랜치에 코드를 push하면 **Actions** 탭에서 `Deploy Poketing to GitHub Pages` 워크플로가 자동 실행되며 `npm ci` → `npm run build` → `actions/deploy-pages` 순서로 배포가 완료됩니다.

---

## 주요 디렉터리 구조

```text
poketing/
├── .github/workflows/deploy.yml   # GitHub Pages 자동 빌드·배포 워크플로
├── scripts/
│   ├── curatedSeed.mjs            # 엄선 호감형 300종 시드 (15셀 × 20종)
│   └── buildRoster.mjs            # PokeAPI 검증 + 15×64 할당 + 몬테카를로 균등화
├── supabase/
│   └── schema.sql                 # 테이블, RLS 정책, 비대칭 기하평균 매칭 RPC
└── src/
    ├── data/
    │   ├── roster.generated.json  # 빌드 타임 생성된 15×64 로스터 및 바이어스
    │   └── roster.ts              # 타입 메타데이터 및 로스터 접근 유틸
    ├── engine/
    │   ├── physiqueGate.ts        # 1단계: 고정 15체격 버킷 라우팅
    │   ├── landmarks.ts           # MediaPipe 478 랜드마크 추출·품질 게이트·즉시 메모리 해제
    │   ├── features.ts            # Roll 보정 + 10차원 특징 벡터 추출
    │   ├── calibration.ts         # 8축 Z-score 표준화 및 클리핑
    │   └── matcher.ts             # 2단계: 64종 RBF+Cosine 유사도·레이더·2문장 근거·상성 3종
    ├── services/
    │   ├── supabase.ts            # Supabase 클라이언트 및 Auth 래퍼
    │   └── dating.ts              # Supabase RPC + 데모 모드 폴백 통합 매칭 서비스
    ├── utils/
    │   ├── shareCard.ts           # CORS 안전(Blob→DataURL) PNG 결과 카드 생성기
    │   └── debugParam.ts          # search & hash query ?debug=1 파서
    └── components/                # 모바일 퍼스트 UI (Landing, Analyze, Result, Onboarding, Matching, DebugPanel)
```
