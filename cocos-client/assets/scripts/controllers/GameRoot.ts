import { _decorator, Component, Label } from "cc";
import { levels } from "../config/GameConfig";
import { GameState, RuntimeState } from "../core/GameState";
import { DouyinPlatform } from "../platform/DouyinPlatform";
import { ApiClient } from "../services/ApiClient";
import { SaveService } from "../services/SaveService";

const { ccclass, property } = _decorator;

@ccclass("GameRoot")
export class GameRoot extends Component {
  @property(Label)
  scoreLabel: Label | null = null;

  @property(Label)
  goalLabel: Label | null = null;

  private readonly stateFactory = new GameState();
  private runtime: RuntimeState | null = null;
  private saveService: SaveService | null = null;

  async start(): Promise<void> {
    const platform = new DouyinPlatform();
    const api = new ApiClient("https://YOUR_API_DOMAIN.com/api");
    this.saveService = new SaveService(platform, api);

    try {
      const user = await this.saveService.bootstrap();
      const level = levels.find((item) => item.id === user.selectedLevel) ?? levels[0];
      this.runtime = this.stateFactory.create("level", user.selectedSnake, level);
      this.refreshHud();
    } catch (error) {
      console.error("启动用户数据失败", error);
      this.runtime = this.stateFactory.create("level", "green", levels[0]);
      this.refreshHud();
    }
  }

  startLevel(levelId: number): void {
    const level = levels.find((item) => item.id === levelId) ?? levels[0];
    this.runtime = this.stateFactory.create("level", this.runtime?.snakeId ?? "green", level);
    this.refreshHud();
  }

  startEndless(): void {
    this.runtime = this.stateFactory.create("endless", this.runtime?.snakeId ?? "green");
    this.refreshHud();
  }

  async submitSettlement(success: boolean): Promise<void> {
    if (!this.runtime || !this.saveService) {
      return;
    }
    const payload = this.stateFactory.createSettlement(this.runtime, success);
    await new ApiClient("https://YOUR_API_DOMAIN.com/api").submitSettlement(this.saveService.getToken(), payload);
  }

  private refreshHud(): void {
    if (!this.runtime) {
      return;
    }
    if (this.scoreLabel) {
      this.scoreLabel.string = `${this.runtime.score}`;
    }
    if (this.goalLabel) {
      this.goalLabel.string = this.runtime.level
        ? `吃豆 ${this.runtime.beansEaten}/${this.runtime.level.targetBeans} 分数 ${this.runtime.score}/${this.runtime.level.targetScore}`
        : `无限模式 分数 ${this.runtime.score}`;
    }
  }
}
