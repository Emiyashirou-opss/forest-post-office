import deskInteriorUrl from '../../assets/pixel/scenes-optimized/desk-interior.webp';
import stage0CampUrl from '../../assets/pixel/stages-optimized/stage0-camp.webp';
import stage1PineUrl from '../../assets/pixel/stages-optimized/stage1-pine.webp';
import stage2MeadowUrl from '../../assets/pixel/stages-optimized/stage2-meadow.webp';
import stage3BridgeUrl from '../../assets/pixel/stages-optimized/stage3-bridge.webp';
import stage4LighthouseUrl from '../../assets/pixel/stages-optimized/stage4-lighthouse.webp';
import stage5MarketUrl from '../../assets/pixel/stages-optimized/stage5-market.webp';
import stage6WorkshopUrl from '../../assets/pixel/stages-optimized/stage6-workshop.webp';

export const STAGE_BACKGROUNDS: Record<number, string> = {
  0: stage0CampUrl,
  1: stage1PineUrl,
  2: stage2MeadowUrl,
  3: stage3BridgeUrl,
  4: stage4LighthouseUrl,
  5: stage5MarketUrl,
  6: stage6WorkshopUrl,
};

export function getTypingBackground(source: 'main' | 'archive' | 'stream', stageId?: number): string {
  if (source === 'main' && stageId !== undefined && STAGE_BACKGROUNDS[stageId]) {
    return STAGE_BACKGROUNDS[stageId];
  }
  return deskInteriorUrl;
}
