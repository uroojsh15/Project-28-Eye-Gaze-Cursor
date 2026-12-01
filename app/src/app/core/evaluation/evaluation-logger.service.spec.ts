import { describe, expect, it } from 'vitest';
import { EvaluationLoggerService } from './evaluation-logger.service';

describe('EvaluationLoggerService (Fitts-Style Metrics)', () => {
  it('computes Shannon Index of Difficulty accurately', () => {
    const logger = new EvaluationLoggerService();
    // D = 300, W = 100 => log2(3 + 1) = 2.0 bits
    expect(logger.computeIndexOfDifficulty(300, 100)).toBe(2);
    // D = 700, W = 100 => log2(7 + 1) = 3.0 bits
    expect(logger.computeIndexOfDifficulty(700, 100)).toBe(3);
  });

  it('aggregates summaries by target width and exports valid CSV', () => {
    const logger = new EvaluationLoggerService();
    logger.recordTrial({
      participantId: 'P01',
      trackingMode: 'mediapipe',
      isSimulated: false,
      smoothingMode: 'one-euro',
      dwellDurationMs: 900,
      trialIndex: 1,
      targetWidthPx: 64,
      distancePx: 320,
      selectionTimeMs: 1450,
      errorClicks: 1,
      success: true,
    });
    logger.recordTrial({
      participantId: 'P01',
      trackingMode: 'mediapipe',
      isSimulated: false,
      smoothingMode: 'one-euro',
      dwellDurationMs: 900,
      trialIndex: 2,
      targetWidthPx: 128,
      distancePx: 320,
      selectionTimeMs: 1050,
      errorClicks: 0,
      success: true,
    });

    expect(logger.meanSelectionTimeMs()).toBe(1250);
    expect(logger.totalErrors()).toBe(1);
    expect(logger.summaryByWidth().length).toBe(2);

    const csv = logger.exportCsv();
    const lines = csv.split('\n');
    expect(lines.length).toBe(3);
    expect(lines[0]).toContain('index_of_difficulty_bits');
    expect(lines[1]).toContain('P01,mediapipe,false,one-euro,900,1,64,320');
  });
});
