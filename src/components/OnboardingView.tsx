import { HeightField } from './HeightField';
import { validHeight } from '../utils/height';
import { resolvePhysiqueGate } from '../engine/physiqueGate';
import {Window} from './Pixel';
import {instagram} from '../services/dating';
import { useState } from 'react';
import {
  HEIGHT_TIER_META,
  KOREAN_REGIONS,
  SILHOUETTE_META,
  SUBCLUSTER_META,
} from '../data/roster';
import type {
  DatingProfile,
  HeightTier,
  MatchAnalysisResult,
  PrivateContact,
  ProfileRegistrationInput,
  SeekingGender,
  SilhouetteType,
  SubCluster,
} from '../types/poketing';

interface OnboardingViewProps {
  analysis: MatchAnalysisResult | null;
  existingProfile: DatingProfile | null;
  existingContact: PrivateContact | null;
  onBack: () => void;
  onSubmit: (form: ProfileRegistrationInput) => Promise<void>;
}

const ALL_HEIGHTS: HeightTier[] = [0, 1, 2];
const ALL_SILHOUETTES: SilhouetteType[] = [0, 1, 2, 3, 4];
const ALL_CLUSTERS: SubCluster[] = ['cute', 'chic', 'sharp', 'warm'];

export function OnboardingView({
  analysis,
  existingProfile,
  existingContact,
  onBack,
  onSubmit,
}: OnboardingViewProps) {
  const effectiveGender = analysis?.physique.gender ?? existingProfile?.gender ?? 'other';
  const [height, setHeight] = useState(String(analysis?.physique.heightCm ?? existingProfile?.height_cm ?? 163));
  const gate = validHeight(height) ? resolvePhysiqueGate({
    gender: effectiveGender, heightCm: Number(height),
    silhouette: analysis?.physique.silhouette ?? existingProfile?.silhouette_type ?? 1,
  }) : null;
  const defaultSeeking: SeekingGender =
    existingProfile?.seeking_gender ??
    (effectiveGender === 'male'
      ? 'female'
      : effectiveGender === 'female'
        ? 'male'
        : 'all');

  const [nickname, setNickname] = useState(existingProfile?.nickname ?? '');
  const [age, setAge] = useState<number>(existingProfile?.age ?? 26);
  const [seekingGender, setSeekingGender] = useState<SeekingGender>(defaultSeeking);
  const [region, setRegion] = useState<string>(existingProfile?.region ?? '서울');
  const [bio, setBio] = useState<string>(existingProfile?.bio ?? '');

  const [prefHeights, setPrefHeights] = useState<HeightTier[]>(
    existingProfile?.preferred_height_tiers ?? [0, 1, 2]
  );
  const [prefSilhouettes, setPrefSilhouettes] = useState<SilhouetteType[]>(
    existingProfile?.preferred_silhouettes ?? [0, 1, 2, 3, 4]
  );
  const [prefClusters, setPrefClusters] = useState<SubCluster[]>(
    existingProfile?.preferred_subclusters ?? ['cute', 'chic', 'sharp', 'warm']
  );

  const [agree,consent]=useState(false);
  const [contactValue, setContactValue] = useState<string>(
    existingContact?.contact_type==='instagram'?existingContact.contact_value:''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pokemonName = analysis?.topMatch.species.koName ?? existingProfile?.pokemon_name ?? '포켓몬';
  const toggleItem = <T,>(list: T[], item: T, setter: (next: T[]) => void) => {
    if (list.includes(item)) {
      if (list.length === 1) return; // Require at least 1 selected
      setter(list.filter((v) => v !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMsg('닉네임을 입력해주세요.');
      return;
    }
    if(!agree || !gate)return;
    setErrorMsg(null);
    setIsSaving(true);
    try {
      await onSubmit({
        nickname: nickname.trim(),
        gender: effectiveGender,
        height_cm: gate.heightCm,
        seeking_gender: seekingGender,
        age,
        region,
        bio: bio.trim() || `${pokemonName} 닮은꼴로 포켓팅 참여했어요!`,
        preferred_height_tiers: prefHeights,
        preferred_silhouettes: prefSilhouettes,
        preferred_subclusters: prefClusters,
        contact_type: "instagram",
        contact_value: instagram(contactValue),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '프로필 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };


 return <Window title="PROFILE.INI" back={onBack}>
 <form onSubmit={handleSubmit}>
 <div className="pk-row">
 <input aria-label="닉네임" required placeholder="닉네임" maxLength={24} value={nickname} onChange={e=>setNickname(e.target.value)}/>
 <label>나이 <input required type="number" min="18" max="99" value={age} onChange={e=>setAge(+e.target.value)}/></label>
 <select aria-label="지역" value={region} onChange={e=>setRegion(e.target.value)}>{KOREAN_REGIONS.map(r=><option key={r}>{r}</option>)}</select>
 <select aria-label="만나고 싶은 상대" value={seekingGender} onChange={e=>setSeekingGender(e.target.value as SeekingGender)}>
 <option value="male">남성</option><option value="female">여성</option><option value="all">모두</option></select>
 <input placeholder="한 줄 소개" value={bio} maxLength={54} onChange={e=>setBio(e.target.value)}/>
 </div>
 <div><HeightField value={height} onChange={setHeight}/>
 {gate && <small role="status">BUCKET: {gate.bucketKey} · {gate.typeLabel}</small>}</div>
 <details><summary>선호 조건 설정</summary>
 <div className="pk-row">{ALL_HEIGHTS.map(v=><button type="button" key={v} aria-pressed={prefHeights.includes(v)} onClick={()=>toggleItem(prefHeights,v,setPrefHeights)}>{HEIGHT_TIER_META[v].label}</button>)}</div>
 <div className="pk-row">{ALL_SILHOUETTES.map(v=><button type="button" key={v} aria-pressed={prefSilhouettes.includes(v)} onClick={()=>toggleItem(prefSilhouettes,v,setPrefSilhouettes)}>{SILHOUETTE_META[v].shortLabel}</button>)}</div>
 <div className="pk-row">{ALL_CLUSTERS.map(v=><button type="button" key={v} aria-pressed={prefClusters.includes(v)} onClick={()=>toggleItem(prefClusters,v,setPrefClusters)}>{SUBCLUSTER_META[v].label}</button>)}</div>
 </details>
 <label>인스타그램 ID<input required placeholder="@username" autoCapitalize="none" value={contactValue} onChange={e=>setContactValue(e.target.value)}
 onBlur={()=>{try{setContactValue(instagram(contactValue))}catch{setErrorMsg('ID 형식을 확인해 주세요.')}}}/></label>
 <label><input type="checkbox" required checked={agree} onChange={e=>consent(e.target.checked)}/> [필수] 사진은 저장되지 않으며, 인스타 ID는 상호 하트 성사 시에만 상대에게 공개되고 탈퇴 시 즉시 삭제됩니다. 이에 동의합니다.</label>
 {errorMsg&&<small role="alert">{errorMsg}</small>}
 <button className="pk-action" disabled={!gate||!agree||isSaving}>프로필 저장</button>
 </form></Window>
}