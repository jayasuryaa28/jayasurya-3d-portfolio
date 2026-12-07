class RetroAudio {
  private enabled = false;
  private ctx: AudioContext | null = null;

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.enabled) {
      this.playTone(523.25, 0.08, "square", 0.06);
      setTimeout(() => this.playTone(659.25, 0.1, "square", 0.06), 70);
    }
    return this.enabled;
  }

  public playTone(freq: number, duration = 0.08, type: OscillatorType = "square", gainVal = 0.05): void {
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  public skillPickup(): void {
    this.playTone(587.33, 0.06, "square", 0.04);
    setTimeout(() => this.playTone(880, 0.1, "square", 0.05), 55);
  }

  public levelUp(): void {
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.09, "triangle", 0.05), i * 65);
    });
  }

  public click(): void {
    this.playTone(740, 0.05, "square", 0.04);
  }

  public smashBlock(): void {
    this.playTone(180, 0.06, "sawtooth", 0.07);
    setTimeout(() => this.playTone(110, 0.09, "square", 0.06), 45);
  }

  public coinPop(): void {
    this.playTone(987.77, 0.07, "square", 0.05);
    setTimeout(() => this.playTone(1318.51, 0.16, "square", 0.05), 70);
  }
}

export const retroAudio = new RetroAudio();
