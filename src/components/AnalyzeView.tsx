import { groupColors } from '../data/audience';
import { HeightField } from './HeightField';
import { validHeight } from '../utils/height';
import {Window,Meter} from './Pixel';
import {FaceCropModal} from './FaceCropModal';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SILHOUETTE_META } from '../data/roster';
import { AXES, isMbti, mbtiToVibeAxes } from '../engine/mbti';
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

  const [gender, setGender] = useState<Exclude<Gender,'other'> | null>(null);
  const [height, setHeight] = useState('163');
  const heightCm = Number(height);
  const valid = validHeight(height);
  const [silhouette, setSilhouette] = useState<SilhouetteType>(1);
  const [letters, setLetters] = useState(['','','','']);
  const type = letters.join('');
  const complete = isMbti(type);
  const mounted = useRef(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync ref and guarantee URL.revokeObjectURL on unmount
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const physique = useMemo(
    () => valid && gender ? resolvePhysiqueGate({ gender, heightCm, silhouette }) : null,
    [gender, heightCm, silhouette, valid]
  );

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
    const target=photos.find(p=>p.id===id);
    if(target) URL.revokeObjectURL(target.previewUrl);
    setPhotos(photos.filter(p=>p.id!==id));
  };

  const clearAllPhotosAndRevoke = () => {
    for(const item of photosRef.current) URL.revokeObjectURL(item.previewUrl);
    photosRef.current=[];
    setPhotos([]);
  };

  const handleRunAnalysis = async () => {
    if (!physique || !complete || isAnalyzing) return;
    const {vibeTemp,vibeEnergy} = mbtiToVibeAxes(type);
    if (photos.length === 0) {
      setErrorMessage('얼굴 사진을 1장 이상 업로드해주세요. (최대 3장까지 평균 분석 가능)');
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);
    setProgress(8);

    try {
      const extraction = await extractFaceFeaturesFromFiles(
        photos.map((p) => p.file),
        () => setProgress(v => Math.min(96, v + 88 / (photos.length + 1)))
      );

      if (!mounted.current) return;
      const raw10 = combineFeatures10(extraction.averagedFeatures8, vibeTemp, vibeEnergy);
      const result = matchPokemonInBucket({
        physique,
        rawFeatures: raw10,
        photoCount: extraction.qualityReports.length,
        qualityReports: extraction.qualityReports,
      });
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
      setProgress(0);
    }
  };

 return <Window title="SCAN_INPUT.SYS" back={isAnalyzing?undefined:onBack}>
 <fieldset disabled={isAnalyzing}>
 <input hidden ref={fileInputRef} type="file" multiple accept="image/*" onChange={e=>handleAddFiles(e.target.files)}/>
 <div className="photos">
 {photos.map((p,i)=><div key={p.id}><button onClick={()=>{setEdit(p.id);setQueue([p.original])}}>
 <img width="56" src={p.previewUrl} alt={'다시 자르기 '+(i+1)}/></button>
 <button aria-label="삭제" onClick={()=>handleRemovePhoto(p.id)}>×</button></div>)}
 </div>
 {photos.length<3&&<button className="upload" onClick={()=>fileInputRef.current?.click()}
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!isAnalyzing)handleAddFiles(e.dataTransfer.files)}}>
 + 사진 선택　{photos.length}/3</button>}
 <div className="body-input">
   <div className="gender-pair" role="group" aria-label="성별">
     {(['female','male'] as const).map(value=>{
       const selected=gender===value;
       const accent=groupColors[value];
       return <button key={value} aria-pressed={selected}
         style={selected ? {background:accent,color:'var(--pk-desk)'} : {color:accent}}
         onClick={()=>setGender(value)}>
         {value==='female'?'여성':'남성'}
       </button>;
     })}
   </div>
 <HeightField value={height} onChange={setHeight}/></div>
 <div className="pk-row pk-shapes">{SILHOUETTE_OPTIONS.map(i=><button key={i} title={SILHOUETTE_META[i].label} aria-pressed={i===silhouette} onClick={()=>setSilhouette(i)}>
 <svg viewBox="0 0 16 16" width="24" height="24" shapeRendering="crispEdges" fill="currentColor">
 <path d="M6 0h4v4H6zM5 9h2v7H5zm4 0h2v7H9z"/><rect x={5-i} y="5" width={6+2*i} height={i===3?4:6}/></svg>{['슬림','표준','탄탄','근육','포근'][i]}</button>)}</div>
 <div className="personality">
   <div className="line"><span>MBTI</span><b>{letters.map(l=>l||'_').join(' ')}</b></div>
   <div className="axes">
    {AXES.map((axis,i)=><div role="group" key={axis} aria-label={axis}>
      {Array.from(axis,l=><button key={l} aria-pressed={letters[i]===l}
        onClick={()=>setLetters(prev=>prev.map((old,j)=>j===i?l:old))}>{l}</button>)}
    </div>)}
   </div>
 </div>
 {errorMessage && <small role="alert">{errorMessage}</small>}
 {isAnalyzing ? <div className="progress" role="progressbar" aria-label="분석 중" aria-valuenow={Math.round(progress)}>
    ANALYZING... <Meter value={progress}/>
 </div> : <button className="pk-action" disabled={!physique||!complete||!photos.length} onClick={handleRunAnalysis}>분석하기</button>}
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