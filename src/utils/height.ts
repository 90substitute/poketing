export const MIN_HEIGHT = 130;
export const MAX_HEIGHT = 230;
export const HEIGHT_ERROR = '키를 3자리 숫자(130~230cm)로 입력해 주세요';

export function clampHeight(cm: number) {
  return Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, cm));
}

export function validHeight(value: string) {
  return /^\d{3}$/.test(value) && clampHeight(Number(value)) === Number(value);
}
