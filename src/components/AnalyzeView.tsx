import {Window} from './Pixel';
import {FaceCropModal} from './FaceCropModal';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SILHOUETTE_META } from '../data/roster';
import { buildDemoRawFaceFeatures8 } from '../engine/calibration';
import { combineFeatures10 } from '../engine/features';
import {
  extractFaceFeaturesFromFiles,
  FaceQualityError,
} from '../engine/landmarks';
import { matchPokemonInBucket } from '../engine/matcher';
import { resolvePhysiqueGate } from '../engine/physiqueGate';
import type {
  Gender,
  MatchAnalysisResult,
  SilhouetteType,
} from '../types/poketing';

interface UploadedPhotoItem {
  id: string;
  original:File;
  file: File;
  previewUrl: string;
}

interface AnalyzeViewProps {
  onBack: () => void;
  onComplete: (result: MatchAnalysisResult) => void;
}

const SILHOUETTE_OPTIONS: SilhouetteType[] = [0, 1, 2, 3, 4];

export function AnalyzeView({ onBack, onComplete }: AnalyzeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [queue,setQueue]=useState<File[]>([]);
  const [edit,setEdit]=useState('');
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>([]);
  const photosRef = useRef<UploadedPhotoItem[]>([]);

  const [gender, setGender] = useState<Gender>('female');
  const [heightCm, setHeightCm] = useState<number>(163);
  const [silhouette, setSilhouette] = useState<SilhouetteType>(1);
  const [vibeTemp, setVibeTemp] = useState<number>(0);
  const [vibeEnergy, setVibeEnergy] = useState<number>(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync ref and guarantee URL.revokeObjectURL on unmount
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const physique = useMemo(
    () => resolvePhysiqueGate({ gender, heightCm, silhouette }),
    [gender, heightCm, silhouette]
  );

  const handleGenderChange = (nextGender: Gender) => {
    setGender(nextGender);
    if (nextGender === 'male' && heightCm < 165) setHeightCm(175);
    if (nextGender === 'female' && heightCm > 172) setHeightCm(162);
    if (nextGender === 'other') setHeightCm(168);
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);

    const remainingSlots = Math.max(0, 3 - photos.length);
    const incoming = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, remainingSlots);

    if (incoming.length === 0) return;

    setQueue(incoming);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    setErrorMessage(null);
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const clearAllPhotosAndRevoke = () => {
    setPhotos((prev) => {
      for (const item of prev) {
        URL.revokeObjectURL(item.previewUrl);
      }
      return [];
    });
  };

  const handleRunAnalysis = async () => {
    if (photos.length === 0) {
      setErrorMessage('얼굴 사진을 1장 이상 업로드해주세요. (최대 3장까지 평균 분석 가능)');
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      const extraction = await extractFaceFeaturesFromFiles(
        photos.map((p) => p.file),
        (msg) => setStatusMessage(msg)
      );

      const raw10 = combineFeatures10(extraction.averagedFeatures8, vibeTemp, vibeEnergy);
      const result = matchPokemonInBucket({
        physique,
        rawFeatures: raw10,
        photoCount: extraction.qualityReports.length,
        qualityReports: extraction.qualityReports,
        isDemoVector: false,
      });
      // Privacy absolute rule: immediately revoke preview Object URLs upon completion
      clearAllPhotosAndRevoke();
      onComplete(result);
    } catch (err) {
      if (err instanceof FaceQualityError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : '얼굴 분석 중 오류가 발생했습니다. 얼굴이 잘 보이는 사진으로 다시 시도해주세요.'
        );
      }
    } finally {
      clearAllPhotosAndRevoke();
      setIsAnalyzing(false);
      setStatusMessage('');
    }
  };

  const handleDemoQuickTest = () => {
    setErrorMessage(null);
    clearAllPhotosAndRevoke();

    const seed =
      Math.floor(Date.now() % 100000) +
      heightCm * 17 +
      silhouette * 31 +
      Math.round((vibeTemp + 2) * 13) +
      Math.round((vibeEnergy + 2) * 29);

    const demo8 = buildDemoRawFaceFeatures8(seed);
    const raw10 = combineFeatures10(demo8, vibeTemp, vibeEnergy);
    const result = matchPokemonInBucket({
      physique,
      rawFeatures: raw10,
      photoCount: 0,
      qualityReports: [],
      isDemoVector: true,
    });
    onComplete(result);
  };


 return <Window title="SCAN_INPUT.SYS" back={isAnalyzing?undefined:onBack}>
 <fieldset disabled={isAnalyzing}>
 <input hidden ref={fileInputRef} type="file" multiple accept="image/*" onChange={e=>handleAddFiles(e.target.files)}/>
 <div className="pk-row">
 {photos.map((p,i)=><div key={p.id}><button onClick={()=>{setEdit(p.id);setQueue([p.original])}}>
 <img width="56" src={p.previewUrl} alt={'다시 자르기 '+(i+1)}/></button>
 <button aria-label="삭제" onClick={()=>handleRemovePhoto(p.id)}>×</button></div>)}
 </div>
 {photos.length<3&&<button className="upload" onClick={()=>fileInputRef.current?.click()}
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!isAnalyzing)handleAddFiles(e.dataTransfer.files)}}>
 + 사진 선택　{photos.length}/3</button>}
 <div className="pk-row"><select aria-label="성별" value={gender} onChange={e=>handleGenderChange(e.target.value as Gender)}>
 <option value="female">여성</option><option value="male">남성</option><option value="other">기타</option></select>
 <label>키 <input type="number" value={heightCm} min={120} max={220} onChange={e=>setHeightCm(+e.target.value)}/> cm</label></div>
 <div className="pk-row pk-shapes">{SILHOUETTE_OPTIONS.map(i=><button key={i} title={SILHOUETTE_META[i].label} aria-pressed={i===silhouette} onClick={()=>setSilhouette(i)}>
 <svg viewBox="0 0 16 16" width="24" height="24" shapeRendering="crispEdges" fill="currentColor">
 <path d="M6 0h4v4H6zM5 9h2v7H5zm4 0h2v7H9z"/><rect x={5-i} y="5" width={6+2*i} height={i===3?4:6}/></svg>{['슬림','표준','탄탄','근육','포근'][i]}</button>)}</div>
 <div>{[vibeTemp,vibeEnergy].map((v,i)=><label key={i} className="pk-stat">{i?'텐션':'온도감'}
 <input type="range" min="-1.5" max="1.5" step=".1" value={v} onChange={e=>(i?setVibeEnergy:setVibeTemp)(+e.target.value)}/>{v}</label>)}</div>
 <small role="status">{errorMessage||statusMessage||'BUCKET: '+physique.bucketKey+' · 64종 대기'}</small>
 <div className="pk-row"><button className="pk-action" disabled={heightCm<120||heightCm>220} onClick={handleRunAnalysis}>분석하기</button>
 <button onClick={handleDemoQuickTest}>데모 결과</button></div>
 </fieldset>
 {queue.length>0&&<FaceCropModal key={queue.length} file={queue[0]} close={()=>{setEdit('');setQueue(queue.slice(1))}}
 apply={file=>{
 const item={id:edit||crypto.randomUUID(),original:queue[0],file,previewUrl:URL.createObjectURL(file)};
 const old=photos.find(p=>p.id===edit);
 if(old) URL.revokeObjectURL(old.previewUrl);
 setPhotos(edit?photos.map(p=>p.id===edit?item:p):[...photos,item]);
 setEdit('');setQueue(queue.slice(1));
 }}/>}
 </Window>
}