import { BeanId, GameMode, GridPoint, LevelConfig, SettlementPayload, SnakeId } from "./GameTypes";

export interface RuntimeState {
  mode: GameMode;
  level?: LevelConfig;
  snakeId: SnakeId;
  snake: GridPoint[];
  direction: GridPoint;
  nextDirection: GridPoint;
  beans: Array<GridPoint & { id: BeanId }>;
  obstacles: GridPoint[];
  score: number;
  beansEaten: number;
  elapsed: number;
  revived: boolean;
}

export class GameState {
  readonly cols = 30;
  readonly rows = 20;

  create(mode: GameMode, snakeId: SnakeId, level?: LevelConfig): RuntimeState {
    return {
      mode,
      level,
      snakeId,
      snake: [
        { x: 4, y: 10 },
        { x: 3, y: 10 },
        { x: 2, y: 10 },
      ],
      direction: { x: 1, y: 0 },
      nextDirection: { x: 1, y: 0 },
      beans: [],
      obstacles: this.generateObstacles(level?.obstacleCount ?? 14),
      score: 0,
      beansEaten: 0,
      elapsed: 0,
      revived: false,
    };
  }

  createSettlement(state: RuntimeState, success: boolean): SettlementPayload {
    return {
      mode: state.mode,
      levelId: state.level?.id,
      success,
      score: state.score,
      beans: state.beansEaten,
      elapsed: state.elapsed,
      revived: state.revived,
      snakeId: state.snakeId,
    };
  }

  generateObstacles(count: number): GridPoint[] {
    const obstacles: GridPoint[] = [];
    let guard = 0;
    while (obstacles.length < count && guard < count * 80) {
      const point = {
        x: 3 + Math.floor(Math.random() * (this.cols - 6)),
        y: 2 + Math.floor(Math.random() * (this.rows - 4)),
      };
      const duplicated = obstacles.some((item) => item.x === point.x && item.y === point.y);
      if (!duplicated && !this.isNearStart(point)) {
        obstacles.push(point);
      }
      guard += 1;
    }
    return obstacles;
  }

  private isNearStart(point: GridPoint): boolean {
    return point.x < 6 && point.y > 7 && point.y < 13;
  }
}
